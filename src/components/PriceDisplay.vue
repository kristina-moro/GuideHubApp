<template>
    <template v-if="price == null">
        <v-skeleton-loader type="text" />
    </template>
    <template v-else>
        <h3>
            {{ (pretext == null ? "" : (pretext + " ")) + formattedPrice }}
        </h3>
    </template>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import type { PropType } from 'vue'

export default defineComponent({
    name: 'PriceDisplay',
    props: {
        price: {
            type: Number as PropType<number | null>,
            default: null
        },
        currency: {
            type: String,
            default: 'USD'
        },
        pretext: {
            type: String as PropType<String | null>,
        }
    },
    setup(props) {
        const formattedPrice = computed(() => {
            if (props.price == null) {
                return 'N/A'
            }
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: props.currency,
                minimumFractionDigits: 0,
                useGrouping: true
            }).format(props.price)
        })

        return { formattedPrice }
    }
})
</script>

<style scoped></style>