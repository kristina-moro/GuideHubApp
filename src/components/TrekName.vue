<template>
    <v-skeleton-loader v-if="!trek" type="ossein" style="height: 100%; width: 100%;"
        class="rounded-xl border-0" />
    <v-card v-else class="pa-5 rounded-xl text-text_color" variant="flat" color="tertiary">

        <div class="trek-card-name-description">
            <h1>{{ (trek?.name ?? "").toUpperCase() }}</h1>
            <PriceDisplay class="trek-card-name-price" :price="trek?.price" :pretext="'trek cost:'.toUpperCase()" />

        </div>

        <div class="trek-card-name-description-body">
            <span class="text-small_text_color font-weight-bold trek-card-name-description-body-by">
                by
            </span>

            <GuideInfo class="avatar" :amount="20" :id="trek?.guide.id" :rating="trek?.guide.rating" :reviews="trek?.guide.reviewNumber" :nickname="trek?.guide.nickname ?? ''"
                :name="trek?.guide.nickname ?? ''" :image="trek?.guide?.avatar" />

            <v-btn class="trek-card-name-description-body-send-message-button text-none rounded-lg" height="3rem"
                width="100%" color="primary" variant="flat">
                Send message
            </v-btn>

            <v-btn class="trek-card-name-description-body-reserve-trek-button text-none rounded-lg" height="3rem"
                width="100%" color="primary" variant="flat">
                Reserve trek
            </v-btn>
        </div>

    </v-card>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import type { Trek } from '../types/Trek'

export default defineComponent({
    name: 'TrekName',
    props: {
        trek: {
            type: Object as () => Trek | null,
            required: false,
            default: null,
        },
    },
    setup(props) {

        const guideImage = computed(() => {
            return props.trek?.guide.avatar && props.trek?.guide.avatar.length
                ? props.trek?.guide.avatar[0]
                : 'https://via.placeholder.com/150';
        })

        return {
            guideImage,
        }
    },
    data() {
        return {
            baseUrl: import.meta.env.VITE_API_URL
        }
    },
});
</script>

<style lang="scss" scoped>
@use '@/styles/settings';

.trek-card-name-description {

    width: 100%;
    display: grid;
    grid-template-columns: 75% auto;
    grid-template-rows: auto;

}

.trek-card-name-description-body {

    width: 100%;
    display: grid;
    grid-template-columns: 1fr auto;
    grid-template-rows: 2rem auto;
    grid-template-areas:
        "by send-message-button"
        "avatar reserve-trek-button";

}

.trek-card-name-description-body-by {
    grid-area: by;
}

.trek-card-name-description-body-avatar {
    grid-area: avatar;
}

.trek-card-name-description-body-send-message-button {
    grid-area: send-message-button;
    justify-self: end;
}

.trek-card-name-description-body-reserve-trek-button {
    grid-area: reserve-trek-button;
    justify-self: end;
    align-self: end;
}

.trek-card-name-price {
    place-content: center;
    text-align: right;
}

@include settings.mobile {

    .trek-card-name-description {

        width: 100%;
        display: grid;
        grid-template-columns: auto;
        grid-template-rows: auto auto;
    }

    .trek-card-name-price {
        text-align: left;
    }

    .trek-card-name-description-body {
        width: 100%;
        display: grid;
        grid-template-columns: auto auto;
        grid-template-rows: auto auto auto;
        grid-template-areas:
            "by by"
            "avatar avatar"
            "send-message-button reserve-trek-button";

        gap: 1rem;
    }

}
</style>
