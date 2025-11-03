<template>
  <v-app>
    <Toaster :theme="reverseTheme" />
    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<script lang="ts" setup>
import { Toaster } from 'vue-sonner'
import { ref, onMounted, onUnmounted, computed } from 'vue'

const systemPrefersDark = ref(window.matchMedia('(prefers-color-scheme: dark)').matches)

const updateTheme = (e: MediaQueryListEvent) => {
  systemPrefersDark.value = e.matches
}

onMounted(() => {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', updateTheme)
})

onUnmounted(() => {
  window.matchMedia('(prefers-color-scheme: dark)').removeEventListener('change', updateTheme)
})

const reverseTheme = computed(() => systemPrefersDark.value ? 'light' : 'dark')
</script>
