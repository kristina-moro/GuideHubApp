<template>
    <div>
        <v-icon size="1.25rem">$star</v-icon>
        <span class="ml-1">{{ rating }} ({{ reviews }} reviews)</span>
    </div>
</template>

<script lang="ts">
import { defineComponent, } from 'vue'
import type { PropType } from 'vue'

export default defineComponent({
    name: 'TrekFrameRating',
    props: {
        rating: {
            type: Number as PropType<Number | null>,
            required: false
        },
        reviews: {
            type: Number,
            required: false
        },
    },
});
</script>