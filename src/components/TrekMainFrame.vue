<template>
    <div>
        <v-card class="mx-auto pa-3 border-0 trek-main-frame" variant="outlined">
            <h2 class="avatar">
                {{ "about trek".toUpperCase() }}
            </h2>
            <ImagesCard class="images" :images="images" />
        </v-card>
    </div>
</template>

<script lang="ts">
import type { Trek } from '@/types/Trek';
import { defineComponent, computed } from 'vue'
import type { PropType } from 'vue'

export default defineComponent({
    name: 'TrekMainFrame',
    props: {
        trek: {
            type: Object as PropType<Trek | null>,
            required: false,
            default: null,
        },
    },
    setup(props) {

        const images = computed(() => {
            return props.trek?.pictures?.map(id =>
                `${import.meta.env.VITE_API_URL}treks/${props.trek!.id}/image/${id}`
            )
        })

        return {
            images,
        }

    },
})
</script>

<style scoped lang="scss">
@use '@/styles/settings';

.trek-main-frame {

    display: grid;

    width: 100%;
    height: 100%;

    grid-template-columns:
        auto;
    grid-template-rows:
    auto 90%;
    grid-template-areas:
        "avatar"
        "images";

}

.avatar {
    grid-area: "avatar";
}

.images {
    grid-area: "images";
}


@include settings.mobile {}
</style>
