<template>
    <div class="trek-frame-rating">
        <v-icon size="1.25rem">$dollar</v-icon>
        <span style="align-content: center;"> from {{ formattedAmount }}/day</span>
    </div>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import type { PropType } from 'vue'

export default defineComponent({
    name: 'PerDaySalary',
    props: {
        amount: {
            type: Number as PropType<number | null>,
            default: null
        },
        currency: {
            type: String,
            default: 'USD'
        },
    },
    setup(props) {
        const formattedAmount = computed(() => {
            if (props.amount == null) {
                return 'N/A'
            }
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: props.currency,
                minimumFractionDigits: 0,
                useGrouping: true
            }).format(props.amount)
        })

        return { formattedAmount }
    }
});
</script>


<style lang="scss" scoped>

</style>