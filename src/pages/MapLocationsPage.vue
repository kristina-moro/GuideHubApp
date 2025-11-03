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

          <v-btn block color="primary" class="mb-2" @click="openAddDialog">
            Add location
          </v-btn>

          <v-divider class="my-3" />
        </v-card>
      </v-col>

      <!-- RIGHT: map + table -->
      <v-col cols="12" md="9">

        <v-toolbar color="tertiary" density="comfortable" elevation="0" >
            <v-toolbar-title class="font-weight-medium">
                            {{ selectedRegion?.name }}
            </v-toolbar-title>
            <v-spacer />
        </v-toolbar>

        <TrekMapPanel
          v-if="selectedRegion && selectedRegion.id !== 0"
          :locations="locations"
          :key="selectedRegion?.id"
          @edit-location="startEditLocation"
        />
        <v-card v-else class="pa-6 rounded-xl" variant="flat" color="tertiary">
          <v-alert type="info" variant="tonal">Choose a region</v-alert>
        </v-card>
      </v-col>

    </v-row>
  </v-container>

  <v-dialog v-model="editDialog" max-width="520">
    <v-card>
      <v-card-title class="text-h6">Edit location</v-card-title>
       <v-card-text v-if="editModel">
         <v-text-field v-model="editModel.name" label="Name" />
         <v-textarea v-model="editModel.description" label="Description" />
         <v-text-field v-model.number="editModel.latitude"  label="Latitude"  type="number" />
         <v-text-field v-model.number="editModel.longitude" label="Longitude" type="number" />
         <v-text-field v-model.number="editModel.altitude" label="Altitude"  type="number" />
       </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="editDialog=false">Cancel</v-btn>
        <v-btn color="primary" :loading="deleting" @click="deleteLocation">Delete</v-btn>
        <v-btn color="primary" :loading="saving" @click="saveLocation">Save</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <v-dialog v-model="addDialog" max-width="520">
    <v-card>
      <v-card-title class="text-h6">Add location</v-card-title>

      <v-card-text>
        <v-alert
          v-if="!selectedRegion || selectedRegion.id === 0"
          type="warning" variant="tonal" class="mb-3"
        >
          Select a region first.
        </v-alert>

        <v-text-field v-model="addModel.name" label="Name" />
        <v-textarea v-model="addModel.description" label="Description" />
        <v-text-field v-model.number="addModel.latitude"  label="Latitude"  type="number" />
        <v-text-field v-model.number="addModel.longitude" label="Longitude" type="number" />
        <v-text-field v-model.number="addModel.altitude" label="Altitude"  type="number" />
      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="addDialog=false" :disabled="creating">Cancel</v-btn>
        <v-btn
          color="primary"
          :loading="creating"
          :disabled="!canSubmitAdd"
          @click="addLocation"
        >
          Add
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

</template>

<script lang="ts">
import { defineComponent, ref, onMounted, watch, computed } from 'vue'
import { useAuth } from '@/composables/useAuth'
import mapApi from '@/api/mapApi'
import type { Region } from '@/types/Region'
import type { Location } from '@/types/Location'
import { toast } from 'vue-sonner'
import TrekMapPanel from '@/components/TrekMapPanel.vue'

export default defineComponent({
  name: 'MapLocationsPage',
  setup() {
    const { checkAuth } = useAuth()

    const regions =  ref<Region[]>([])
    const selectedRegion = ref<Region | null>(null)

    const locations = ref<Location[]>([])

    const loading = ref(false)
    const errorMessage = ref<string | null>(null)

    const confirmDelete = ref(false)

    const editDialog = ref(false)
    const editModel = ref<Location | null>(null)
    const saving = ref(false)
    const deleting = ref(false)
    const addDialog = ref(false)
    const creating  = ref(false)

    const addModel = ref({
      name: '',
      description: '',
      latitude: null as number | null,
      longitude: null as number | null,
      altitude: null as number | null,
    })

    watch(selectedRegion, () => { fetchLocations() })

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

    const fetchLocations = async () => {
      if (!selectedRegion.value || selectedRegion.value.id === 0) {
        locations.value = []
        return
      }
      loading.value = true
      errorMessage.value = null
      try {
        const data = await mapApi.getLocationsByRegionId(selectedRegion.value.id)
        locations.value = Array.isArray(data) ? data : []
      } catch (err) {
        errorMessage.value = `Failed to load map for region ${selectedRegion.value.name}`
        toast.error(errorMessage.value)
        locations.value = []
      } finally {
        loading.value = false
      }
    }

    onMounted(async () => {
      await checkAuth()
      await fetchRegions()
    })

  function startEditLocation(loc: Location) {
    editModel.value = { ...loc }
    editDialog.value = true
  }

  function openAddDialog() {
    addModel.value = { name: '', description: '', latitude: null, longitude: null, altitude: null }
    addDialog.value = true
  }

  // валидация для кнопки Add
  const canSubmitAdd = computed(() => {
    const lat = Number(addModel.value.latitude)
    const lon = Number(addModel.value.longitude)
    return !!selectedRegion.value
      && selectedRegion.value.id !== 0
      && Number.isFinite(lat) && Math.abs(lat) <= 90
      && Number.isFinite(lon) && Math.abs(lon) <= 180
  })

  async function addLocation() {
    if (!canSubmitAdd.value) return
    const regionId = selectedRegion.value!.id

    // безопасное приведение чисел
    const lat = Number(addModel.value.latitude)
    const lon = Number(addModel.value.longitude)
    const alt = Number(addModel.value.altitude)
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      toast.error('Latitude/Longitude are required and must be numbers')
      return
    }

    try {
      creating.value = true
      const created = await mapApi.addLocation({
        regionId,
        name: (addModel.value.name ?? '').trim(),
        description: (addModel.value.description ?? '').trim(),
        latitude: lat,
        longitude: lon,
        altitude: Number.isFinite(alt) ? alt : 0,
      })

      // добавляем в список (или можно сделать await fetchLocations())
      locations.value = [...locations.value, created]

      addDialog.value = false
      toast.success('Location added')
    } catch (e) {
      console.error(e)
      toast.error(`Couldn't add location`)
    } finally {
      creating.value = false
    }
  }

  async function saveLocation() {
    if (!editModel.value) return
    try {
      saving.value = true

      const id = editModel.value.id
      const payload = {
        name: (editModel.value.name ?? '').trim(),
        description: (editModel.value.description ?? '').trim(),
        latitude: Number(editModel.value.latitude),
        longitude: Number(editModel.value.longitude),
        altitude: Number.isFinite(Number(editModel.value.altitude)) ? Number(editModel.value.altitude) : 0,
      }

      const resp = await mapApi.updateLocation(id, payload)
      const patch = resp?.id ? resp : { id, ...payload }

      locations.value = locations.value.map(l =>
        l.id === id ? { ...l, ...patch } : l
      )

      editDialog.value = false
      toast.success('Location updated')
    } finally {
      saving.value = false
    }
  }

  async function deleteLocation() {
      const id = editModel?.value?.id
      if (!id) return
      try {
        deleting.value = true
        await mapApi.deleteLocation(id)
        locations.value = locations.value.filter(l => l.id !== id)
        editDialog.value = false
        toast.success('Location deleted')
      } catch (e) {
        console.error(e)
        toast.error(`Couldn't delete location`)
      } finally {
        deleting.value = false
      }
    }

    return {
      regions, selectedRegion,
      locations, loading, errorMessage,
      startEditLocation, editDialog, editModel, saving, saveLocation,
      deleting, deleteLocation,
      addDialog, addModel, canSubmitAdd, creating,
      openAddDialog, addLocation,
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
