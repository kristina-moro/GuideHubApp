<template>
    <v-chip :color="level == 'hard' ? 'primary' : level == 'easy' ? 'green_chip' : 'secondary'" variant="flat"
        style="place-content: center; padding-top: 0.125rem;">
        {{ level }}
    </v-chip>
</template>

<script lang="ts">
import { defineComponent, } from 'vue';

export default defineComponent({
    name: 'TrekFrameLevel',
    props: {
        level: {
            type: String,
            required: true,
        },
    },
});
</script>