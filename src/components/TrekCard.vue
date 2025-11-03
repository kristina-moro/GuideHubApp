<template>
  <v-card class="pa-5 rounded-xl" :style="{ width, height }" variant="flat" color="tertiary">

    <div class="text-text_color trek-card-body">

      <v-row>
        <v-col cols="6" class="d-flex justify-left">
          <h3>{{ trek.region.toUpperCase() }}</h3>
        </v-col>
        <v-col cols="6" class="d-flex justify-end  ">
          <PriceDisplay :price="trek?.price" style="float: inline-start;" />
        </v-col>
      </v-row>

      <div class="trek-card-chips">
        <TrekFrameLevel :level="trek.level" />
        <v-chip class="text-center" variant="outlined" style="place-content: center; padding-top: 0.125rem;">
          {{ trek.days }} days
        </v-chip>
        <v-chip variant="outlined" style="place-content: center; padding-top: 0.125rem;">
          {{ trek.altitude }}m
        </v-chip>
      </div>

      <v-carousel height="11.5rem" :show-arrows="trek.pictures.length > 1 ? 'hover' : false" @click.stop
        class="mt-2 rounded-xl trek-frame-card-carousel" cover :hide-delimiters="true">
        <v-carousel-item cover v-for="(pictureId, i) in trek.pictures" :key="i"
          :src="`${baseUrl}treks/${trek.id}/image/${pictureId}`">
        </v-carousel-item>

        <v-btn class="elevation-0"
          style="position: absolute; right: 0.25rem; bottom: 0.25rem; background-color: transparent;" icon>
          <HeartFavorite :isFavourite="trek.isFavourite" @update:isFavourite="onFavouriteToggle" class="text-white"/>
        </v-btn>
      </v-carousel>

      <TrekFrameRating :rating="trek.rating" :reviews="trek.reviewNumber" />

      <h3 style="font-weight: 600;"> {{ trek.name }}</h3>

      <div class="text-small_text_color trek-card-description">
        {{ trek.description }}
      </div>

      <h3 v-if="trek.guide.id" style="font-weight: 600;"> Trek owner</h3>

      <GuideInfo v-if="trek.guide.id" :id="trek.guide.id" :amount="trek.guide.dayFeeFrom"
        :currency="trek.guide.feeCurrency" :rating="trek.guide.rating" :reviews="trek.guide.reviewNumber"
        :nickname="trek.guide.nickname" :name="trek.guide.nickname" :image="trek.guide.avatar" />

      <v-btn class="text-none text-decoration-underline font-weight-bold" :to="{
        name: '/TrekPage', params: {
          id: trek.id,
        }
      }" variant="text">Details</v-btn>

      <SignInDialog v-model:try-open="showSignInDialog" />

    </div>

  </v-card>
</template>

<script lang="ts">
import { defineComponent, ref, computed } from 'vue'
import type { Trek } from '../types/Trek'
import trekApi from '@/api/trekApi'
import { oidcService } from '@/auth/OidcService'
import SignInDialog from '@/components/SignInDialog.vue'

export default defineComponent({
  name: 'TrekCard',
  components: { SignInDialog },
  props: {
    trek: {
      type: Object as () => Trek,
      required: true,
    },
    width: {
      type: String,
      default: '100%'
    },
    height: {
      type: String,
      default: 'auto'
    }
  },
  setup(props) {
    const showSignInDialog = ref<boolean>(false)

    const guideImage = computed(() => {
      return props.trek.guide.avatar?.length ? props.trek.guide.avatar[0] : 'https://via.placeholder.com/150'
    })

    const onFavouriteToggle = async () => {
      const isAuth = await oidcService.isAuthenticated()
      if (!isAuth) {
        showSignInDialog.value = true
        return
      }

      props.trek.isFavourite = !props.trek.isFavourite

      if (props.trek.isFavourite) {
        await trekApi.addTrekInFavourites(props.trek.id)
      } else {
        await trekApi.deleteTrekFromFavourites(props.trek.id)
      }
    }

    return {
      guideImage,
      onFavouriteToggle,
      showSignInDialog,
      baseUrl: import.meta.env.VITE_API_URL,
    }
  },
})
</script>

<style lang="scss" scoped>
@use '@/styles/settings';

.trek-card-body {
  display: grid;
  grid-template-columns: auto;
  grid-template-rows: auto auto auto auto auto 1fr auto auto auto;
  height: 100%;
  gap: 1rem;
}

.trek-card-chips {
  display: grid;
  grid-template-columns: auto auto auto;
  grid-template-rows: auto;
  width: 100%;
  gap: 1rem;
}

.trek-card-description {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

@include settings.mobile {}
</style>
