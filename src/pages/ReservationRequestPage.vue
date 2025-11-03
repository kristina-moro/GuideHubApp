<template>
    <div>
        {{ text }}
    </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'

export default defineComponent({
    name: 'ReservationRequestPage',
    setup() {


        const text = ref(localStorage.getItem('reservation-request'))
        return {
            text,
        }
    }
});
</script>