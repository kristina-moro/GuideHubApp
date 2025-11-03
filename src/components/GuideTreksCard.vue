<template>
    <v-container fluid class="treks-area d-flex flex-wrap justify-center" style="gap: 1rem;">
      <div v-for="trek in treksData.items" :key="trek.id">
        <TrekCard :trek="trek" width="22rem" height="35rem" />
      </div>
    </v-container>
</template>


<script lang="ts">
import guideApi from '@/api/guideApi'
import { defineComponent, ref } from 'vue'
import type { PropType } from 'vue'
import type { TreksResponse } from '@/types/TreksResponse'

export default defineComponent({
  name: 'GuideTreksCard',
  props: {
    treksData: {
      type: Object as () => TreksResponse,
      required: true,
    },
  },

})
</script>


<style scoped lang="scss">
@use '@/styles/settings';

$gap: 1rem;

.treks-area {
  width: 85%;
  justify-self: center;
}

</style>
