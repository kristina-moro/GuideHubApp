<template>
  <v-card variant="flat" class="pa-0 overflow-hidden rounded-lg">
    <v-toolbar color="transparent" density="compact" elevation="0">
      <slot name="title">
        <v-toolbar-title class="text-subtitle-1">{{ title }}</v-toolbar-title>
      </slot>
      <v-spacer />
      <slot name="actions" />
    </v-toolbar>

    <div class="px-3 pb-2">
      <v-text-field
        v-model="q"
        :label="searchLabel"
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        density="compact"
        clearable
      />
    </div>

    <template v-if="loading && !items?.length">
      <v-skeleton-loader type="list-item-two-line" class="mx-3 mb-2" />
      <v-skeleton-loader type="list-item-two-line" class="mx-3 mb-2" />
      <v-skeleton-loader type="list-item-two-line" class="mx-3 mb-2" />
    </template>

    <!-- Виртуальный скролл для больших списков -->
    <v-virtual-scroll
      v-if="virtual"
      :items="filtered"
      :item-height="itemHeight"
      style = "height: fit-content; max-height: 50hiv; margin-bottom: 25px;"
    >
      <template #default="{ item }">
        <SearchListItem
          :item="item"
          :active="isSelected(item)"
          :title="titleOf(item)"
          :subtitle="subtitleOf(item)"
          @click="select(item)"
        >
          <template #prepend>
            <slot name="item-prepend" :item="item" />
          </template>
          <template #append>
            <slot name="item-append" :item="item" />
          </template>
        </SearchListItem>
        <v-divider />
      </template>
    </v-virtual-scroll>

    <!-- Обычный список -->
    <v-list v-else density="comfortable" class="py-0">
      <template v-for="item in filtered" :key="keyOf(item)">
        <SearchListItem
          :item="item"
          :active="isSelected(item)"
          :title="titleOf(item)"
          :subtitle="subtitleOf(item)"
          @click="select(item)"
        >
          <template #prepend>
            <slot name="item-prepend" :item="item" />
          </template>
          <template #append>
            <slot name="item-append" :item="item" />
          </template>
        </SearchListItem>
        <v-divider />
      </template>
    </v-list>

    <v-alert
      v-if="!loading && !filtered.length"
      type="info" variant="tonal" class="ma-3"
    >
      {{ emptyText }}
    </v-alert>
  </v-card>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

type Item = Record<string, any>

const props = withDefaults(defineProps<{
  modelValue: any                      // выбранный id или объект
  items: Item[]
  itemTitle?: string | ((item: Item) => string)
  itemSubtitle?: string | ((item: Item) => string)
  itemValue?: string | ((item: Item) => any)
  returnObject?: boolean               // если true — эмитим объект
  title?: string
  searchLabel?: string
  emptyText?: string
  loading?: boolean
  virtual?: boolean
  height?: string | number
  itemHeight?: number
}>(), {
  itemTitle: 'name',
  itemSubtitle: undefined,
  itemValue: 'id',
  returnObject: false,
  title: 'Список',
  searchLabel: 'Поиск',
  emptyText: 'Treks not found',
  loading: false,
  virtual: true,
  height: '55vh',
  itemHeight: 64,
})

const emit = defineEmits<{
  (e: 'update:modelValue', v: any): void
  (e: 'select', item: Item): void
}>()

const q = ref('')

function getProp<T = any>(rule: string | ((i: Item) => T) | undefined, item: Item): T | undefined {
  if (!rule) return undefined
  return typeof rule === 'function' ? rule(item) : (item as any)[rule]
}

function keyOf(item: Item) {
  const v = getProp(props.itemValue, item)
  return v ?? JSON.stringify(item)
}
function titleOf(item: Item) {
  return getProp(props.itemTitle, item) ?? ''
}
function subtitleOf(item: Item) {
  return getProp(props.itemSubtitle, item)
}

const filtered = computed(() => {
  const query = q.value.trim().toLowerCase()
  if (!query) return props.items || []
  return (props.items || []).filter(it => {
    const t = (titleOf(it) || '').toString().toLowerCase()
    const s = (subtitleOf(it) || '').toString().toLowerCase()
    const k = String(keyOf(it)).toLowerCase()
    return t.includes(query) || s.includes(query) || k.includes(query)
  })
})

function isSelected(item: Item) {
  return props.returnObject
    ? props.modelValue && keyOf(props.modelValue) === keyOf(item)
    : props.modelValue === keyOf(item)
}

function select(item: Item) {
  emit('select', item)
  emit('update:modelValue', props.returnObject ? item : keyOf(item))
}
</script>

<!-- Внутренний элемент списка (изолирован стилистически) -->
<script lang="ts">
export default {}
</script>


