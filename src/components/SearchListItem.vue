<template>
  <v-list-item
    :active="active"
    :title="title"
    :subtitle="subtitle"
    @click="$emit('click')"
  >
    <template #prepend>
      <slot name="prepend">
        <v-avatar size="28" variant="tonal" class="mr-2">
          <v-icon>mdi-map-marker-path</v-icon>
        </v-avatar>
      </slot>
    </template>

    <template #append>
      <slot name="append" />
    </template>
  </v-list-item>
</template>

<script setup lang="ts">
defineProps<{
  item: any
  title: string
  subtitle?: string
  active?: boolean
}>()

defineEmits<{
  (e: 'click'): void
}>()
</script>
