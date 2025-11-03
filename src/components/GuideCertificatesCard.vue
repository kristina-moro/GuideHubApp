<template>
  <v-row style="width: 85%; justify-self: center;">
     <v-col style="gap: 1rem;" v-for="(certificate, idx) in certificatesData?.items" :key="idx">
        <GuideCertificateCard :certificate="certificate" @show-carousel="handleShowCarouselAction" />
     </v-col>
  </v-row>

  <FullscreenCarousel
      :images="getImages"
      v-model:show-full-screen="showFullScreen"
      v-model:current-index="currentIndex"
      :raw="true"/>
</template>

<script lang="ts">
import { defineComponent, computed, ref } from 'vue'
import type { GetCertificateResponse } from '@/types/GetCertificateResponse'
import type { Certificate } from '@/types/Certificate'

export default defineComponent({
  name: 'GuideCertificatesCard',
  props: {
    certificatesData: {
      type: Object as () => GetCertificateResponse,
      required: true,
    },
  },
  setup(props) {
    const showFullScreen = ref(false)
    const currentIndex = ref(0)

    const getImages = computed(() => {
      return props.certificatesData?.items?.map(cert => cert.image) || []
    })

    const handleShowCarouselAction = (idx: number) => {
      currentIndex.value = idx-1
      showFullScreen.value = true
    }

    return {
      showFullScreen,
      currentIndex,
      getImages,
      handleShowCarouselAction
    }
  }
})
</script>

<style scoped lang="scss">
@use '@/styles/settings';

$gap: 2rem;

</style>
