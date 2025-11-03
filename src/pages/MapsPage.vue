<template>
  <v-combobox
      v-model="selectedRegion"
      :items="regions"
      item-title="name"
      item-value="id"
      label="Region"
      clearable
      variant="outlined"
      density="compact"
      menu-icon="mdi-menu-down"
  />

  <v-combobox
      v-model="selectedRawRoute"
      :items="rawRoutes"
      item-title="name"
      item-value="id"
      label="Routes"
      clearable
      variant="outlined"
      density="compact"
  />


  <v-container fluid v-if="locations">
    <v-card class="blog-card pa-5 rounded-xl text-text_color" variant="flat" color="tertiary">
      <v-progress-linear indeterminate v-if="loading" class="mb-4" />

      <v-alert v-if="errorMessage" type="error" variant="tonal" class="mb-4">
        {{ errorMessage }}
      </v-alert>

      <div v-if="!loading">
        <MapLibreView :locations="locations" class="mb-6" />

        <v-list v-if="locations.length" density="compact">
          <v-list-item
            v-for="(loc, idx) in locations"
            :key="loc.id ?? idx"
>
            <v-list-item-title>
              {{ loc.name ?? `Location ${idx + 1}` }}
            </v-list-item-title>
            <v-list-item-subtitle>
              lat: {{ loc.latitude.toFixed(6) }},
              lon: {{ loc.longitude.toFixed(6) }}
              <span v-if="loc.altitude !== undefined && loc.altitude !== null">
                , alt: {{ Math.round(loc.altitude as number) }} м
              </span>
            </v-list-item-subtitle>
          </v-list-item>
        </v-list>

        <div v-else class="text-medium-emphasis">No data for map</div>
      </div>
    </v-card>
  </v-container>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted, watch } from 'vue'
import { useAuth } from '@/composables/useAuth'
import router from '@/router'
import { useRouter } from 'vue-router';
import mapApi from '@/api/mapApi'
import type { Region } from '@/types/Region'
import type { RawRoute } from '@/types/RawRoute'
import type { Location } from '@/types/Location'
import { toast } from 'vue-sonner'


export default defineComponent({
  name: 'MapsPage',
  components: {  },
  setup() {
    const { isAuthenticated, currentUserInfo, checkAuth } = useAuth()

    const regions =  ref<Region[]>([])
    const selectedRegion = ref<Region | null>(null)

    const rawRoutes = ref<RawRoute[]>([])
    const selectedRawRoute = ref<RawRoute | null>(null)

    watch(selectedRegion, () => { fetchRawRoutes(); })
    watch(selectedRawRoute, () => { fetchLocations(); })

    const locations = ref<Location[]>([])
    const loading = ref(false)
    const errorMessage = ref<string | null>(null)

    const fetchRegions = async () => {
      try {
        loading.value = true;
        const data = await mapApi.getRegions();
        regions.value = [ { id: 0, name: 'All regions' }, ...(Array.isArray(data) ? data : []) ];
        selectedRegion.value = { id: 0, name: 'All regions' };
      } catch (e) {
         console.error(e);
         regions.value = [];
      } finally {
        loading.value = false
      }
    };

    const fetchRawRoutes = async () => {
      if (!selectedRegion.value?.id) {
        rawRoutes.value = [];
        locations.value = [];
        return;
      }
      loading.value = true;
      try {
        const data = await mapApi.getRawRoutes(selectedRegion.value.id);
        rawRoutes.value = [ { id: 0, name: 'All routes' }, ...(Array.isArray(data) ? data : []) ];
        selectedRawRoute.value = { id: 0, name: 'All routes' };
        locations.value = [];
      } catch (e) {
        console.error(e);
        rawRoutes.value = [];
        locations.value = [];
      } finally {
        loading.value = false;
      }
    };

    async function fetchLocations() {
      if (!selectedRawRoute.value) return;
      loading.value = true
      errorMessage.value = null
      try {
        const data = await mapApi.getLocationsByMapId(selectedRawRoute.value.id)
        locations.value = Array.isArray(data) ? data : []
        // toast.success(`Загружено точек: ${locations.value.length}`)
      } catch (err) {
        errorMessage.value = `Failed to upload map ${selectedRawRoute.value.id}`
        toast.error(errorMessage.value)
        locations.value = []
      } finally {
        loading.value = false
      }
    }

    onMounted(async () => {
      await checkAuth()
      await fetchRegions()
      await fetchLocations()
    })

    return {
          currentUserInfo, isAuthenticated,
          locations,
          regions, selectedRegion,
          rawRoutes, selectedRawRoute,
           loading, errorMessage,
        }
        }
});
</script>

<style scoped lang="scss">
@use '@/styles/settings';

</style>
