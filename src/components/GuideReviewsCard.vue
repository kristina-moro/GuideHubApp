<template>
   <v-card class="review-area pa-5 rounded-xl text-text_color" variant="flat" color="tertiary" v-for="review in reviewsData?.items" :key="review.id">
        <GuideReviewCard :review="review" @show-carousel="handleShowCarouselAction" />
   </v-card>

   <FullscreenCarousel
      v-model:images="images"
      v-model:show-full-screen="showFullScreen"
      v-model:current-index="currentIndex"
      :raw="true"/>
</template>


<script lang="ts">
import guideApi from '@/api/guideApi'
import { defineComponent, ref } from 'vue'
import type { PropType } from 'vue'
import type { GuideReviewResponse } from '@/types/GuideReviewResponse'
import type { ReviewPhoto } from '@/types/ReviewPhoto'

export default defineComponent({
  name: 'GuideReviewsCard',
  props: {
    reviewsData: {
      type: Object as () => GuideReviewResponse,
      required: true,
    },
  },
  setup(props) {
    const showFullScreen = ref(false)
    const currentIndex = ref(0)
    const images = ref<string[]>([])

    const handleShowCarouselAction = (reviewId: number) => {
      guideApi.getGuideReviewPhotos(reviewId)
        .then((photos) => {
          images.value = photos.map(photo => photo.image)
          currentIndex.value = 0
          showFullScreen.value = true
        })
        .catch((error) => {
          console.error('Error while getGuideReviewPhotos:', error)
        })
    }

    return {
      showFullScreen,
      currentIndex,
      images,
      handleShowCarouselAction
    }
  }
})
</script>


<style scoped lang="scss">
@use '@/styles/settings';

$gap: 1rem;

.review-area {
    width: 85%;
    display: flex;
    justify-self: center;
    margin-bottom: 2rem;
    gap: 2rem;
    max-height: 104.5rem;
}

</style>
