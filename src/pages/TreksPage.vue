<template>
  <div>
    <SearchForm />

    <v-container fluid class="d-flex flex-wrap justify-center" style="gap: 1rem;">
      <div v-for="trek in treksData.items" :key="trek.id">
        <TrekCard :trek="trek" width="22rem" height="49rem" />
      </div>
    </v-container>

  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import SearchForm from '@/components/SearchForm.vue'
import SignInButton from '@/components/SignInButton.vue'
import trekApi from '@/api/trekApi'
import type { Trek } from '@/types/Trek'
import type { IPaginated } from '@/types/IPaginated'

export default defineComponent({
  name: 'TreksPage',
  components: {
    SearchForm,
    SignInButton,
  },
  setup() {
    const treksData = ref<IPaginated<Trek>>({
      items: [],
      total: 0,
    });
    const loading = ref<boolean>(false)
    const error = ref<string | null>(null)

    const fetchTreks = async () => {
      loading.value = true;
      error.value = null;
      try {
        treksData.value = await trekApi.getTreks()
      } catch (err) {
        console.error(err)

      } finally {
        loading.value = false;
      }
    };

    onMounted(() => {
      fetchTreks()
    })

    return {
      treksData,
      loading,
      error,
      notifications: false,
      sound: true,
      widgets: false,
    }
  }
});
</script>
