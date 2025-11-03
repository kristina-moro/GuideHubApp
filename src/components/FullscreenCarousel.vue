<template>
  <v-dialog color="transparent" fullscreen v-model="showFullScreen" class="align-center justify-center"
    @wheel="handleWheel" @keydown.right="nextImage" @keydown.left="prevImage" @keydown.esc="closeDialog">
    <v-card color="transparent" class="overlay-v-card" height="auto" variant="outlined">
      <v-carousel v-model="currentIndexInternal" :show-arrows="images.length > 1" width="100%" height="100%">
        <v-carousel-item v-for="(img, idx) in images" :key="idx" :src="raw ? `data:image/png;base64,${img}` : img" />
        <v-btn class="elevation-0" @click="closeDialog" style="position: absolute; right: 1rem; top: 3rem" icon>
          <v-icon size="2rem">$close</v-icon>
        </v-btn>
      </v-carousel>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { defineComponent, ref, watch } from 'vue'

export default defineComponent({
  name: 'FullScreenDialog',
  props: {
    images: {
      type: Array as () => string[],
      default: () => []
    },
    showFullScreen: {
      type: Boolean,
      default: false
    },
    currentIndex: {
      type: Number,
      default: 0
    },
    raw: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:showFullScreen', 'update:currentIndex'],
  setup(props, { emit }) {
    const currentIndexInternal = ref(props.currentIndex)
    const showFullScreen = ref(props.showFullScreen)

    watch(
      () => props.showFullScreen,
      (val) => {
        showFullScreen.value = val
        if (val) {
          currentIndexInternal.value = props.currentIndex
        }
      }
    )

    watch(showFullScreen, (val) => {
      emit('update:showFullScreen', val);
    })

    watch(
      () => props.currentIndex,
      (val) => {
        currentIndexInternal.value = val;
      }
    )

    watch(currentIndexInternal, (val) => {
      emit('update:currentIndex', val);
    })

    const nextImage = () => {
      currentIndexInternal.value =
        currentIndexInternal.value + 1 === props.images.length
          ? 0
          : currentIndexInternal.value + 1;
    }

    const prevImage = () => {
      currentIndexInternal.value =
        currentIndexInternal.value - 1 < 0
          ? props.images.length - 1
          : currentIndexInternal.value - 1;
    }

    const closeDialog = () => {
      showFullScreen.value = false;
    }

    const handleWheel = (event: WheelEvent) => {
      if (event.deltaX > 0) {
        nextImage()
      } else if (event.deltaX < 0) {
        prevImage()
      }

      if (event.deltaY > 0) {
        prevImage()
      } else if (event.deltaY < 0) {
        nextImage()
      }
    }

    return {
      raw: props.raw,
      currentIndexInternal,
      showFullScreen,
      nextImage,
      prevImage,
      closeDialog,
      handleWheel
    }
  }
})
</script>

<style scoped>
.overlay-v-card {
  background: transparent;
  box-shadow: none;
}
</style>
