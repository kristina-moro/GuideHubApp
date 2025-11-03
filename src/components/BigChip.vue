<template>

    <v-card class="pa-5 rounded-lg big-chip text-text_color" variant="flat" color="tertiary">
        <span> {{ header }}</span>
        <v-divider></v-divider>
        <h3>
            <slot></slot>
        </h3>
    </v-card>

</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
    name: 'BigChip',
    props: {
        header: {
            type: String,
            required: false
        },
    },
    setup() {
        return {
        }

    },
})
</script>

<style scoped lang="scss">
.big-chip {
    display: grid;

    gap: 0.5rem;
}
</style>