<template>
  <div class="favourite-button" @click="toggle">
    <svg :class="isFavourite ? 'text-primary' : ''" width="34" height="34" viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="0.5" y="0.5" width="33" height="33" rx="10.5" :stroke="isFavourite ? 'transparent' : 'currentColor'"
        fill="none" />
      <path
        d="M9.31802 11.318C7.56066 13.0754 7.56066 15.9246 9.31802 17.682L17.0001 25.364L24.682 17.682C26.4393 15.9246 26.4393 13.0754 24.682 11.318C22.9246 9.56066 20.0754 9.56066 18.318 11.318L17.0001 12.6361L15.682 11.318C13.9246 9.56066 11.0754 9.56066 9.31802 11.318Z"
        :stroke="isFavourite ? 'transparent' : 'currentColor'" :fill="isFavourite ? 'currentColor' : 'none'"
        :stroke-width="isFavourite ? 10 : 1.7" />
    </svg>
    <span class="text-text_color" style="font-weight: 550; margin-left: 0.5rem;">{{ text }}</span>
  </div>
</template>

<script lang="ts">
import { defineComponent, toRefs } from 'vue'

export default defineComponent({
  name: 'HeartFavorite',
  props: {
    isFavourite: {
      type: Boolean,
      default: false,
    },
    text: {
      type: String,
      default: null,
    },
    strokeColor: {
      type: String,
      default: '#FAFAFA',
    },
  },
  emits: ['update:isFavourite'],
  setup(props, { emit }) {
    const { isFavourite, text, strokeColor } = toRefs(props)

    const toggle = () => {
      emit('update:isFavourite', !isFavourite.value);
    }

    return {
      isFavourite,
      text,
      strokeColor,
      toggle,
    }
  },
})
</script>

<style scoped>
.favourite-button {
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  font-size: 14px;
  color: #000;
}
</style>
