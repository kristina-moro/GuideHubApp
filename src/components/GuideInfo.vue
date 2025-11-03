<template>
    <div class="avatar-info">
        <GuideAvatar class="avatar mb-1" :id="id"  size="5rem" :image="image" />

        <div class="name pl-5">
            <v-skeleton-loader v-if="name == null" type="h3" />
            <h3 v-else >{{name}} </h3>
        </div>

        <div class="info pl-5">
            <PerDaySalary :amount="amount" :currency="currency" />
            <TrekFrameRating :rating="rating" :reviews="reviews" />
        </div>
    </div>

</template>

<script lang="ts">
import { defineComponent } from 'vue'
import type { PropType } from 'vue'

export default defineComponent({
    name: 'GuideInfo',
    props: {
        id: {
            type: String,
            required: true
        },
        image: {
            type: String as PropType<String | null>,
            required: false
        },
        nickname: {
            type: String,
            required: false
        },
        name: {
            type: String,
            required: false
        },
        rating: {
            type: Number as PropType<Number | null>,
            required: false
        },
        reviews: {
            type: Number,
            required: false
        },
        amount: {
            type: Number as PropType<number | null>,
            default: null
        },
        currency: {
            type: String,
            default: 'USD'
        },
    },
    setup() {
        return {
        }

    },
})
</script>

<style scoped lang="scss">

.avatar-info {
    display: grid;

    grid-template-columns:
        auto 1fr;
    grid-template-rows:
        auto 1fr;
    grid-template-areas:
        "avatar name"
        "avatar info";

}

.avatar {
    grid-area: avatar;
}

.name {
    grid-area: name;
}

.info {
    grid-area: info;

    align-content: flex-end;
}

</style>
