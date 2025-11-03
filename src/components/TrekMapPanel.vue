<template>
  <v-card class="pa-0 rounded-xl text-text_color right-card" variant="flat" color="tertiary">
    <div class="content">
      <div v-if="title != null" class="panel-title px-4 pt-3 pb-1 text-subtitle-1 font-weight-medium">
        {{ title }}
      </div>

      <!-- карта -->
      <MapLibreView ref="mapRef" class="map-box"
          :locations="locations"
           @edit="(loc) => $emit('edit-location', loc)"
      />

      <!-- таблица -->
      <div v-if="locations?.length" class="table-wrap px-4 pb-4">
        <v-data-table
          :headers="headers"
          :items="locations"
          item-key="id"
          density="compact"
          fixed-header
          height="clamp(240px, 35vh, 520px)"
          :items-per-page="-1"
          hide-default-footer
          @click:row="onRowClick"
          class="rounded-lg"
        >
          <!-- Колонка: Точка (имя + координаты) -->
          <template #item.point="{ item, index }">
            <div class="font-medium" style="font-weight: bold;">
              {{ item.name || `Location ${index + 1}` }}
            </div>
            <div class="text-medium-emphasis text-caption">
              lat: {{ item.latitude.toFixed(6) }}, lon: {{ item.longitude.toFixed(6) }}
              <span v-if="item.altitude !== undefined && item.altitude !== null">
                , alt: {{ Math.round(item.altitude) }} м
              </span>
            </div>
          </template>

          <!-- Колонка: Описание -->
          <template #item.description="{ item }">
            {{ item.description || '—' }}
          </template>
        </v-data-table>
      </div>

      <div v-else class="px-4 pb-4">
        <v-alert type="info" variant="tonal">No locations</v-alert>
      </div>
    </div>
  </v-card>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import MapLibreView, { type MapLibreViewExposed } from '@/components/MapLibreView.vue'
import type { Location } from '@/types/Location'

const props = defineProps<{
  title?: string
  locations: Location[]
}>()

const headers = [
  { title: 'Точка', key: 'point', sortable: false },
  { title: 'Описание', key: 'description', sortable: false, width: '50%' },
]

const mapRef = ref<MapLibreViewExposed | null>(null)

const emit = defineEmits<{ (e: 'edit-location', loc: Location): void }>()

function onRowClick(_e: MouseEvent, ctx: any) {
  const loc = (ctx?.item?.raw ?? ctx?.item) as Location | undefined
  if (!loc) return
  mapRef.value?.flyToLocation(loc, { zoom: 15, showPopup: true })
}
</script>

<style scoped lang="scss">
.right-card {
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 32px); // подстрой под свою верхнюю шапку, если есть
}
.content {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 0;           /* отступы даём локально в секциях */
  flex: 1;
  min-height: 0;        /* критично для внутреннего скролла */
}
.panel-title {
  line-height: 1.2;
}
.map-box {
  height: clamp(300px, 45vh, 560px);
  border-radius: 12px;
  overflow: hidden;
  margin: 0 16px;       /* визуально выровнять с таблицей */
}
.table-wrap {
  flex: 1;
  min-height: 0;
  overflow: hidden;     /* скролл будет внутри v-data-table */
}
</style>
