<template>
  <div>
    <SearchForm />

    <v-container style="margin-top: 4rem;" class="d-flex justify-space-between align-center pa-0">
      <h2 class="header-section mb-0" style="margin-left: 6rem;">TOP TREKS OF THE SERVICE</h2>
      <v-btn style="margin-right: 6rem; padding: 1rem 1.5rem;" class="d-flex align-center" variant="outlined" size="small" rounded="lg" color="black"
              :to="{ name: '/TreksPage' }">
        See all
      </v-btn>
    </v-container>
    <div v-if="treksLoading" class="d-flex justify-center my-10">
       <v-progress-circular indeterminate />
    </div>
    <v-container v-else fluid class="d-flex flex-wrap justify-center" style="gap: 1rem;">
      <div v-for="trek in treksData" :key="trek.id">
        <TrekCard :trek="trek" width="22rem" height="49rem" />
      </div>
    </v-container>


    <v-container style="margin-top: 4rem;" class="d-flex justify-space-between align-center pa-0">
      <h2 class="header-section mb-0" style="margin-left: 6rem;">TOP GUIDES OF THE SERVICE</h2>
      <v-btn style="margin-right: 6rem; padding: 1rem 1.5rem;" class="d-flex align-center" variant="outlined" size="small" rounded="lg" color="black"
             :to="{ name: '/GuidesPage' }">
        See all
      </v-btn>
    </v-container>
    <div v-if="guidesLoading" class="d-flex justify-center my-10">
           <v-progress-circular indeterminate />
        </div>
    <v-container fluid class="d-flex flex-wrap justify-center" style="gap: 1rem;">
      <div v-for="guide in guidesData" :key="guide.id">
        <GuideCard :guide="guide" width="22rem" height="27rem" />
      </div>
    </v-container>

  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import SearchForm from '@/components/SearchForm.vue'
import guideApi from '@/api/guideApi'
import trekApi from '@/api/trekApi'
import type { Trek } from '@/types/Trek'
import GuideCard from '@/components/GuideCard.vue'
import type { GuideProfile } from '@/types/GuideProfile'

export default defineComponent({
  name: 'HomePage',
  components: {
    SearchForm,
  },
  setup() {
    const treksData = ref<Array<Trek> | null>(null);
    const guidesData = ref<Array<GuideProfile> | null>(null)
    const treksLoading = ref<boolean>(false)
    const guidesLoading = ref<boolean>(false)
    const error = ref<string | null>(null)

    const fetchTreks = async () => {
      treksLoading.value = true;
      error.value = null;
      try {
        treksData.value = await trekApi.getTopTreks()
      } catch (err) {
        console.error(err)

      } finally {
        treksLoading.value = false;
      }
    };

    const fetchGuides = async () => {
      guidesLoading.value = true;
      error.value = null;
      try {
        guidesData.value = await guideApi.getTopGuides()
      } catch (err) {
        console.error(err)
      } finally {
        guidesLoading.value = false;
      }
    };

    onMounted(async () => {
      fetchTreks()
      fetchGuides()
    })

    return {
      treksData,
      guidesData,
      treksLoading,
      guidesLoading,
      error,
      notifications: false,
      sound: true,
      widgets: false,
    }
  }
});
</script>


<style scoped lang="scss">
.header-section {
    margin-left: 4rem;
    margin-top: 3rem;
    margin-bottom: 1rem;
}
</style>


