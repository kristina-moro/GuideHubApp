<template>
    <v-btn @click.stop :to="{ name: '/GuidePage', params: { id } }" class="elevation-0" icon :size="size">
        <v-skeleton-loader v-if="!image" type="avatar" :size="size" class="guide-avatar-sceleton" :width="size"
            :height="size" />
        <v-avatar v-else :size="size" :image="`data:image/jpeg;base64,${image}`" />
    </v-btn>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import type { PropType } from 'vue'

export default defineComponent({
    name: 'GuideAvatar',
    props: {
        id: {
            type: String,
            required: true
        },
        image: {
            type: String as PropType<String | null>,
            required: false
        },
        size: {
            type: [String, Number] as PropType<string | number>,
            required: false,
            default: 88
        }
    },
    setup(props) {

        return {
        }
    }
})
</script>

<style scoped lang="scss">
.guide-avatar-sceleton {
    background: transparent;

    :deep(.v-skeleton-loader__avatar) {
        width: 100% !important;
        height: 100% !important;
        margin: 0px !important;
        max-width: none;
        min-width: none;
        max-height: none;
        min-height: none;
    }
}
</style>
