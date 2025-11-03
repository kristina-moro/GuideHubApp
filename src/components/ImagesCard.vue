<template>
    <v-card class="border-0" variant="outlined">
        <v-skeleton-loader v-if="images == null" type="ossein" style="height: 100%; width: 100%;"
            class="rounded-xl border-0" />

        <div v-else class="images-card">


            <div class="images-card-top">

                <v-skeleton-loader v-if="images.length < 3" type="ossein" style="height: 100%; width: 100%;"
                    class="rounded-xl border-0" />
                <v-carousel v-else height="100%" class="rounded-xl" :show-arrows="false" cover hide-delimiter-background
                    hide-delimiters>
                    <v-carousel-item @click="openFullScreen(2)" class="cursor-pointer" cover :src="images[2]">
                    </v-carousel-item>
                </v-carousel>

                <v-skeleton-loader v-if="images.length < 4" type="ossein" style="height: 100%; width: 100%;"
                    class="rounded-xl border-0" />
                <v-carousel v-else height="100%" class="rounded-xl" :show-arrows="false" cover hide-delimiter-background
                    hide-delimiters>
                    <v-carousel-item @click="openFullScreen(3)" class="cursor-pointer" cover :src="images[3]">
                    </v-carousel-item>
                </v-carousel>

            </div>

            <div class="images-card-middle">

                <v-skeleton-loader v-if="images.length < 1" type="ossein" style="height: 100%; width: 100%;"
                    class="rounded-xl border-0" />
                <v-carousel v-else height="100%" class="rounded-xl" :show-arrows="false" cover hide-delimiter-background
                    hide-delimiters>
                    <v-carousel-item @click="openFullScreen(0)" class="cursor-pointer" cover :src="images[0]">
                    </v-carousel-item>
                </v-carousel>

                <v-skeleton-loader v-if="images.length < 2" type="ossein" style="height: 100%; width: 100%;"
                    class="rounded-xl border-0" />
                <v-carousel v-else height="100%" class="rounded-xl" :show-arrows="false" cover hide-delimiter-background
                    hide-delimiters>
                    <v-carousel-item @click="openFullScreen(1)" class="cursor-pointer" cover :src="images[1]">
                    </v-carousel-item>
                </v-carousel>

            </div>

            <div class="images-card-bottom">
                <v-skeleton-loader v-if="images.length < 5" type="ossein" style="height: 100%; width: 100%;"
                    class="rounded-xl border-0" />
                <v-carousel v-else height="100%" class="rounded-xl" :show-arrows="false" cover hide-delimiter-background
                    hide-delimiters>
                    <v-carousel-item @click="openFullScreen(4)" class="cursor-pointer" cover :src="images[4]">
                    </v-carousel-item>
                </v-carousel>

                <v-btn :disabled="!(images?.length > 0)" height="100%"
                    class="text-none rounded-xl text-decoration-underline"
                    @click="openFullScreen(images.length > 5 ? 5 : images.length - 1)" variant="text">
                    See more
                </v-btn>
            </div>
        </div>

        <FullscreenCarousel 
            :images="images || []" 
            v-model:show-full-screen="showFullScreen" 
            v-model:current-index="currentIndex"/>
    </v-card>

</template>

<script lang="ts">
import { defineComponent, ref } from 'vue'
import type { PropType } from 'vue'

export default defineComponent({
    name: 'PriceDisplay',
    props: {
        images: {
            type: [Array, null] as PropType<string[] | null>,
            default: () => null
        },
    },
    setup() {
        const showFullScreen = ref(false)
        const currentIndex = ref(0)

        function openFullScreen(index: number) {
            currentIndex.value = index
            showFullScreen.value = true
        }

        return {
            showFullScreen,
            currentIndex,
            openFullScreen
        }
    }
})
</script>

<style scoped lang="scss">
@use '@/styles/settings';

$gap: 1rem;

.images-card {
    display: grid;

    height: 100%;

    grid-template-columns: auto;
    grid-template-rows: minmax(0, 1.5fr) minmax(0, 3.5fr) minmax(0, 1.5fr);

    gap: $gap;
}

.images-card-top {
    display: grid;

    grid-template-rows: auto;
    grid-template-columns: auto 40%;

    gap: $gap;
}

.images-card-middle {
    display: grid;

    grid-template-rows: auto;
    grid-template-columns: auto 30%;

    gap: $gap;
}

.images-card-bottom {
    display: grid;

    grid-template-rows: auto;
    grid-template-columns: auto 35%;

    gap: $gap;
}
</style>