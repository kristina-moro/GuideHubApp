<template>
  <v-container fluid>
    <v-row>

      <!-- LEFT: filters -->
      <v-col cols="12" md="3">
        <v-card class="pa-4 rounded-xl sticky-sidebar" variant="flat" color="tertiary">

          <v-combobox
            v-model="selectedRegion"
            :items="regions"
            item-title="name"
            item-value="id"
            label="Region"
            variant="outlined"
            density="compact"
            menu-icon="mdi-menu-down"
            append-inner-icon="$menuDown"
            :disabled="loading"
            class="mb-3"
          />

          <SearchList
            v-model="selectedRawRoute"
            :return-object="true"
            :items="rawRoutes"
            item-title="name"
            item-value="id"
            title="Treks"
            search-label="Trek search"
            :loading="loading"
          />

          <v-btn block color="primary" class="mb-2" @click="uploadDialog = true">
            Add map
          </v-btn>
          <v-divider class="my-3" />
        </v-card>
      </v-col>

      <!-- RIGHT: map + table -->
      <v-col cols="12" md="9">

        <v-toolbar color="tertiary" density="comfortable" elevation="0" >
            <v-toolbar-title class="font-weight-medium">
                            {{ currentRouteTitle }}
            </v-toolbar-title>
            <v-spacer />
            <v-btn style="margin-right: 5px;" v-if="selectedRawRoute != null"  variant="flat" color="primary" class="mb-2" :disabled="!canDelete" @click="bulkCreateLocations()">
                Save locations
            </v-btn>
            <v-btn v-if="selectedRawRoute != null"  variant="flat" color="primary" class="mb-2" :disabled="!canDelete" @click="confirmDelete = true">
                Delete
            </v-btn>
        </v-toolbar>


        <TrekMapPanel
          v-if="selectedRawRoute"
          :locations="locations"
        />
        <v-card v-else class="pa-6 rounded-xl" variant="flat" color="tertiary">
          <v-alert type="info" variant="tonal">Choose a trek</v-alert>
        </v-card>
      </v-col>

    </v-row>
  </v-container>

  <v-dialog v-model="uploadDialog" max-width="520">
    <v-card>
      <v-card-title class="text-h6">Upload trek map</v-card-title>
      <v-card-text>
        <v-alert
          v-if="!selectedRegion || selectedRegion.id === 0"
          type="warning"
          variant="tonal"
          class="mb-3"
        >
          To upload a map choose a region
        </v-alert>

        <v-file-input
          v-model="uploadFile"
          label="Файл маршрута (KML/KMZ/GPX)"
          accept=".kml,.kmz,.gpx"
          prepend-inner-icon="mdi-file-upload"
          variant="outlined"
          density="compact"
          :disabled="uploading"
          show-size
          :clearable="true"
        />
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="closeUploadDialog" :disabled="uploading">Cancel</v-btn>
        <v-btn
          color="primary"
          :loading="loading"
          @click="doUpload"
        >
          Add
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <!-- Диалог подтверждения удаления -->
  <v-dialog v-model="confirmDelete" max-width="480">
    <v-card>
      <v-card-title class="text-h6">Delete trek file?</v-card-title>
      <v-card-text>
        Delete trek file {{ selectedRawRoute?.name }} ?
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="confirmDelete = false">Cancel</v-btn>
        <v-btn color="error" @click="handleDelete">Delete</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted, watch, computed } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { useRoute, useRouter } from 'vue-router'
import mapApi from '@/api/mapApi'
import type { Region } from '@/types/Region'
import type { RawRoute } from '@/types/RawRoute'
import type { Location } from '@/types/Location'
import { toast } from 'vue-sonner'
import TrekMapPanel from '@/components/TrekMapPanel.vue'

export default defineComponent({
  name: 'MapRawRoutesPage',
  setup() {
    //const router = useRouter()
    //const route = useRoute()

    const { checkAuth } = useAuth()

    const regions =  ref<Region[]>([])
    const selectedRegion = ref<Region | null>(null)

    const rawRoutes = ref<RawRoute[]>([])
    const selectedRawRoute = ref<RawRoute | null>(null)

    const locations = ref<Location[]>([])

    const loading = ref(false)
    const creating = ref(false)
    const errorMessage = ref<string | null>(null)

    const confirmDelete = ref(false)
    const canDelete = computed(() =>
      !!(selectedRawRoute.value && selectedRawRoute.value.id && selectedRawRoute.value.id !== 0)
    )
    const currentRouteTitle = computed(() =>
      selectedRawRoute.value?.name ?? 'Trek map'
    )

    watch(selectedRegion, () => { fetchRawRoutes() })
    watch(selectedRawRoute, () => { fetchLocations() })

    const fetchRegions = async () => {
      try {
        loading.value = true
        const data = await mapApi.getRegions()
        regions.value = [{ id: 0, name: 'All regions' }, ...(Array.isArray(data) ? data : [])]
        selectedRegion.value = { id: 0, name: 'All regions' }
      } catch (e) {
        console.error(e)
        regions.value = []
      } finally {
        loading.value = false
      }
    }

    const fetchRawRoutes = async () => {
      // Если выбраны "All regions", просто очищаем список маршрутов — ждём конкретный регион
      if (!selectedRegion.value || selectedRegion.value.id === 0) {
        rawRoutes.value = []
        selectedRawRoute.value = null
        locations.value = []
        return
      }
      loading.value = true
      try {
        const data = await mapApi.getRawRoutes(selectedRegion.value.id)
        rawRoutes.value = Array.isArray(data) ? data : []
        selectedRawRoute.value = null //{ id: 0, name: 'All routes' }
        locations.value = []
      } catch (e) {
        console.error(e)
        rawRoutes.value = []
        selectedRawRoute.value = null
        locations.value = []
      } finally {
        loading.value = false
      }
    }

    const fetchLocations = async () => {
      if (!selectedRawRoute.value || selectedRawRoute.value.id === 0) {
        locations.value = []
        return
      }
      loading.value = true
      errorMessage.value = null
      try {
        const data = await mapApi.getLocationsByMapId(selectedRawRoute.value.id)
        locations.value = Array.isArray(data) ? data : []
      } catch (err) {
        errorMessage.value = `Failed to load map ${selectedRawRoute.value.id}`
        toast.error(errorMessage.value)
        locations.value = []
      } finally {
        loading.value = false
      }
    }

    function onAddRoute() {
        doUpload()
    }

    function selectRoute(item: RawRoute) {
      selectedRawRoute.value = item
      fetchLocations()
    }

    async function handleDelete() {
      if (!canDelete.value || !selectedRawRoute.value) {
        confirmDelete.value = false
        return
      }
      try {
        loading.value = true
        await mapApi.deleteRawRoute(selectedRawRoute.value.id)
        toast.success('Trek map deleted')
        confirmDelete.value = false
        await fetchRawRoutes()
        locations.value = []
      } catch (e) {
        console.error(e)
        toast.error(`Couldn't delete trek map`)
      } finally {
        loading.value = false
      }
    }

    onMounted(async () => {
      await checkAuth()
      await fetchRegions()
      // не грузим точки до явного выбора маршрута
    })

  const uploadDialog = ref(false)
    const uploadFile = ref<File | null>(null)
    const uploading = ref(false)

    const canUpload = computed(() =>
      !!uploadFile.value &&
      !!selectedRegion.value &&
      selectedRegion.value.id !== 0 &&
      !uploading.value
    )

    function closeUploadDialog() {
      uploadDialog.value = false
      uploadFile.value = null
    }

    async function doUpload() {
      if (!canUpload.value) return
      try {
        uploading.value = true
        const created: RawRoute = await mapApi.addRawRoute(
          selectedRegion.value!.id,
          uploadFile.value!
        )

        toast.success('Map is uploaded')

        await fetchRawRoutes()
        const found = rawRoutes.value.find(r => r.id === created.id)
        selectedRawRoute.value = found ?? created
        await fetchLocations()

        closeUploadDialog()
      } catch (e) {
        console.error(e)
        toast.error(`Couldn't upload map`)
      } finally {
        uploading.value = false
      }
    }

    async function bulkCreateLocations() {
      if (selectedRegion?.value?.id == null || !Number.isFinite(selectedRegion?.value?.id)) {
        toast.error('Region not found')
        return
      }
      if (!locations.value.length) {
        toast.info('Locations not found')
        return
      }

      creating.value = true
      let ok = 0
      const failed: Array<{ idx: number; name: string; reason: string }> = []

      for (let i = 0; i < locations.value.length; i++) {
        const src = locations.value[i]

        if (!Number.isFinite(src.latitude) || !Number.isFinite(src.longitude)) {
          failed.push({ idx: i, name: src.name ?? `Location ${i + 1}`, reason: 'Coordinates are incorrect' })
          toast.error(`Точка #${i + 1}: Coordinates are incorrect`)
          continue
        }

        try {
          const created = await mapApi.addLocation({
            regionId: selectedRegion?.value?.id,
            name: src.name ?? `Location ${i + 1}`,
            description: src.description ?? '',
            latitude: src.latitude,
            longitude: src.longitude,
            altitude: Number.isFinite(src.altitude) ? src.altitude : 0,
          })

          locations.value[i] = { ...src, id: created.id }
          ok++
        } catch (e: any) {
          const reason =
            e?.response?.data?.message ||
            e?.message ||
            'Unknown error'
          failed.push({ idx: i, name: src.name ?? `Location ${i + 1}`, reason })
          toast.error(`Failed to create location #${i + 1} (${src.name ?? '—'}): ${reason}`)
        }
      }

      creating.value = false
      toast.success(`Finished: created ${ok}, errors: ${failed.length}`)
      return { ok, failed }
    }

    return {
      regions, selectedRegion,
      rawRoutes, selectedRawRoute, selectRoute,
      locations, loading, errorMessage,
      confirmDelete, canDelete, currentRouteTitle,
      onAddRoute, handleDelete,
      uploadDialog, doUpload, uploadFile, uploading, closeUploadDialog,
      creating, bulkCreateLocations
    }
  }
})
</script>

<style scoped lang="scss">
.sticky-sidebar {
  position: sticky;
  top: 16px;
}
</style>
