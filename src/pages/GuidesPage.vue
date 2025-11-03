<template>
  <div>
    <SearchForm />

    <v-container v-if="!loading && guides" fluid class="d-flex flex-wrap justify-center" style="gap: 1rem;">
      <div v-for="guide in guides" :key="guide.id">
        <GuideCard v-if="guide.id" :guide="guide" width="22rem" height="24rem" />
      </div>
    </v-container>

  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import GuideCard from '@/components/GuideCard.vue'
import guideApi from '@/api/guideApi'
import type { GuideProfile } from '@/types/GuideProfile'

export default defineComponent({
  name: 'GuidesPage',
  components: {  GuideCard },
  setup() {
    const guides = ref<Array<GuideProfile> | null>(null)
    const loading = ref<boolean>(false)
    const error = ref<string | null>(null)

    const fetchGuides = async () => {
      loading.value = true;
      error.value = null;
      try {
        guides.value = await guideApi.getGuides()
      } catch (err) {
        console.error(err)
      } finally {
        loading.value = false;
      }
    };

    onMounted(() => {
      fetchGuides()
    })

    return {
      guides,
      loading,
      error,
      notifications: false,
      sound: true,
      widgets: false,
    }
  }
});
</script>
