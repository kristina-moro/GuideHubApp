<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import maplibregl from 'maplibre-gl'
import type { Location } from '@/types/Location'

const props = defineProps<{ locations: Location[] }>()

const mapEl = ref<HTMLDivElement | null>(null)
let map: maplibregl.Map | null = null

let ready = false

const MAPTILER_KEY = import.meta.env.VITE_MAPTILER_KEY as string
const FIT_PADDING = { top: 20, right: 20, bottom: 20, left: 20 }

const emit = defineEmits<{ (e: 'edit', loc: Location): void }>()

function toGeoJSON(locs: Location[]): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: locs
      .filter(l => Number.isFinite(l.latitude) && Number.isFinite(l.longitude))
      .map(l => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [l.longitude, l.latitude] },
        properties: { id: l.id, name: l.name, alt: l.altitude ?? null }
      }))
  }
}

function fitToData() {
  if (!map || !props.locations.length) return

  const coords = props.locations
    .filter(l => Number.isFinite(l.longitude) && Number.isFinite(l.latitude))
    .map(l => [l.longitude, l.latitude] as [number, number])

  if (coords.length === 1) {
    map.easeTo({ center: coords[0], zoom: 12, duration: 0 })
    return
  }

  // Явный подсчёт min/max
  let [minLon, minLat] = coords[0]
  let [maxLon, maxLat] = coords[0]
  for (let i = 1; i < coords.length; i++) {
    const [lon, lat] = coords[i]
    if (lon < minLon) minLon = lon
    if (lon > maxLon) maxLon = lon
    if (lat < minLat) minLat = lat
    if (lat > maxLat) maxLat = lat
  }

  const bounds = new maplibregl.LngLatBounds([minLon, minLat], [maxLon, maxLat])
  map.fitBounds(bounds, { padding: { top: 20, right: 20, bottom: 20, left: 20 }, maxZoom: 12, animate: false })
}

function buildRouteFeature(locs: Location[]): GeoJSON.Feature<GeoJSON.LineString> | null {
  // координаты в порядке [lon, lat]
  const coords = locs
    .filter(l => Number.isFinite(l.latitude) && Number.isFinite(l.longitude))
    .map(l => [l.longitude, l.latitude] as [number, number])

  if (coords.length < 2) return null

  return {
    type: 'Feature',
    properties: {},
    geometry: { type: 'LineString', coordinates: coords }
  }
}

function upsertRoute() {
  if (!map) return
  const feature = buildRouteFeature(props.locations)
  const src = map.getSource('route') as maplibregl.GeoJSONSource | undefined

  if (!feature) {
    // нет линии (меньше 2 точек) — очистим источник, если он есть
    if (src) src.setData({ type: 'FeatureCollection', features: [] } as any)
    return
  }

  if (src) {
    src.setData(feature as any)
  } else {
    map.addSource('route', { type: 'geojson', data: feature })

    // Основная линия
    map.addLayer({
      id: 'route-line',
      type: 'line',
      source: 'route',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#3B82F6',   // синий
        'line-width': 4,
        'line-opacity': 0.9
      }
    })

    // (опционально) стрелочки по линии — видно направление
    map.addLayer({
      id: 'route-arrows',
      type: 'symbol',
      source: 'route',
      layout: {
        'symbol-placement': 'line',
        'symbol-spacing': 50,
        'text-field': '▶',
        'text-size': 12
      },
      paint: { 'text-color': '#3B82F6' }
    })
  }
}


function upsertData() {
  if (!map) return
  const data = toGeoJSON(props.locations)
  const src = map.getSource('points') as maplibregl.GeoJSONSource | undefined

  if (src) {
    src.setData(data)
  } else {
    map.addSource('points', {
      type: 'geojson',
      data,
      cluster: true,
      clusterRadius: 30,
      clusterMaxZoom: 16
    })

    // Кластеры
    map.addLayer({
      id: 'clusters',
      type: 'circle',
      source: 'points',
      filter: ['has', 'point_count'],
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['get', 'point_count'], 2, 12, 100, 22, 500, 32],
        'circle-color': '#7e57c2'
      }
    })
    map.addLayer({
      id: 'cluster-count',
      type: 'symbol',
      source: 'points',
      filter: ['has', 'point_count'],
      layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-size': 12 }
    })

    // Обычные точки (цвет/размер по alt)
    map.addLayer({
      id: 'points',
      type: 'circle',
      source: 'points',
      filter: ['!', ['has', 'point_count']],
      paint: {
        'circle-radius': [
          'interpolate', ['linear'], ['coalesce', ['to-number', ['get', 'alt']], 0],
          0, 4, 1000, 6, 3000, 8
        ],
        'circle-color': [
          'interpolate', ['linear'], ['coalesce', ['to-number', ['get', 'alt']], 0],
          0, '#2e7d32',
          500, '#f9a825',
          1500, '#ef6c00',
          2500, '#c62828'
        ],
        'circle-stroke-color': '#fff',
        'circle-stroke-width': 1,
        'circle-opacity': 0.9
      }
    })

    // Попап по клику
    map.on('click', 'points', (e) => {
      const f = e.features?.[0]
      if (!f) return
      // достаём id из properties и находим полную Location
      const id = Number(f.properties?.id)
      const loc = props.locations.find(l => l.id === id)
      if (!loc) return

      // выделим точку на карте (если хочешь оставить подсветку)
      upsertSelected(loc)

      // если попап больше не нужен — закомментируй блок ниже
      new maplibregl.Popup()
        .setLngLat((f.geometry as any).coordinates)
        .setHTML(
          `<strong>${loc.name ?? 'Точка'}</strong><br/>
           lat: ${loc.latitude.toFixed(6)}<br/>
           lon: ${loc.longitude.toFixed(6)}${
             loc.altitude != null ? `<br/>alt: ${Math.round(loc.altitude)} м` : ''
           }`
        )
        .addTo(map!)

      emit('edit', loc)
    })


    map.on('mouseenter', 'points', () => { if (map) map.getCanvas().style.cursor = 'pointer' })
    map.on('mouseleave', 'points', () => { if (map) map.getCanvas().style.cursor = '' })
  }

  upsertRoute()
  fitToData()
}

function ensureLoaded(): Promise<void> {
  return new Promise((res) => {
    if (map && (ready || map.loaded())) return res()   // ← ключевая строка
    const handler = () => { ready = true; map?.off('load', handler); res() }
    map?.on('load', handler)
  })
}

// Подсветка выбранной точки (опционально)
function upsertSelected(l?: Location) {
  if (!map) return
  const src = map.getSource('selected') as maplibregl.GeoJSONSource | undefined
  const feature = l
    ? { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [l.longitude, l.latitude] } }
    : { type: 'FeatureCollection', features: [] }

  if (src) src.setData(feature as any)
  else {
    map.addSource('selected', { type: 'geojson', data: feature as any })
    map.addLayer({
      id: 'selected-point',
      type: 'circle',
      source: 'selected',
      paint: {
        'circle-radius': 8,
        'circle-color': '#ef4444',
        'circle-stroke-color': '#fff',
        'circle-stroke-width': 2
      }
    })
  }
}

// Публичный метод: центрироваться на точке + попап
async function flyToLocation(loc: Location, opts?: { zoom?: number; showPopup?: boolean }) {
  if (!map) return
  await ensureLoaded()
  const zoom = opts?.zoom ?? 14
  const center: [number, number] = [loc.longitude, loc.latitude]

  map.easeTo({ center, zoom, duration: 600 })
  upsertSelected(loc)

  if (opts?.showPopup) {
    new maplibregl.Popup()
      .setLngLat(center)
      .setHTML(
        `<strong>${loc.name ?? 'Точка'}</strong><br/>
         lat: ${loc.latitude.toFixed(6)}<br/>
         lon: ${loc.longitude.toFixed(6)}${
           loc.altitude != null ? `<br/>alt: ${Math.round(loc.altitude)} м` : ''
         }`
      )
      .addTo(map)
  }
}

onMounted(() => {
  if (!mapEl.value) return

  const initialCenter: [number, number] =
    props.locations?.length
      ? [props.locations[0].longitude, props.locations[0].latitude]
      : [27.7172453, 85.3239605]

  map = new maplibregl.Map({
    container: mapEl.value,
    style: `https://api.maptiler.com/maps/outdoor/style.json?key=${MAPTILER_KEY}`,
    center: initialCenter, // потом fitToData() всё равно подгонит
    zoom: 16,
    pitch: 55
  })
  map.addControl(new maplibregl.NavigationControl(), 'top-right')
  map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }))

  map.on('load', () => {
    ready = true
    // Рельеф (DEM)
    map!.addSource('terrain-dem', {
      type: 'raster-dem',
      url: `https://api.maptiler.com/tiles/terrain-rgb-v2/tiles.json?key=${MAPTILER_KEY}`,
      tileSize: 256
    })
    //map!.setTerrain({ source: 'terrain-dem', exaggeration: 1.3 })
    ready = true

    upsertData()
  })
})

watch(() => props.locations, () => upsertData(), { deep: true })

onBeforeUnmount(() => { map?.remove(); map = null })

export interface MapLibreViewExposed {
  flyToLocation: (loc: Location, opts?: { zoom?: number; showPopup?: boolean }) => Promise<void> | void
}

defineExpose<MapLibreViewExposed>({ flyToLocation })

</script>

<template>
  <div
    ref="mapEl"
    style="width:100%;
           height: clamp(300px, 45vh, 600px);
           border-radius:12px; overflow:hidden;"
  />
</template>

<style>
@import "maplibre-gl/dist/maplibre-gl.css";
</style>
