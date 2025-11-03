<template>
    <div class="review-card">
        <div class="review-details">
            <div v-if="review.mainPicture" class="review-photos">
                <v-img cover class="cursor-pointer guide-review-card-image"
                    :src="`data:image/png;base64,${review.mainPicture}`" @click="onPictureClick(review.id)" />
            </div>

            <p style="font-size: smaller;">{{ review.writtenAt }}</p>
            <v-rating readonly v-model="review.rating" :length="5" :size="26" half-increments color="yellow"
                background-color="grey lighten-2" />
            <div style="display: flex; align-items: center;">
                <v-avatar v-if="review.hikerAvatar" style="margin-right: 0.4rem;" :size="36"
                    :image="`data:image/png;base64,${review.hikerAvatar}`" />
                <v-avatar v-else style="margin-right: 0.4rem;" :size="36" :image="avatarImage" />
                <p style="font-weight: 600; margin-left: 0.3rem;">{{ review.hikerNickname }}</p>
            </div>
            <div style="margin-top: 1rem;">{{ review.header }}</div>
            <div style="margin-top: 1rem;">
                <span v-if="!isExpanded">{{ truncatedReviewContent }}</span>
                <span v-else>{{ review.content }}</span>
                <span style="font-weight: 650; margin-left: 0.5rem; font-size: smaller; text-decoration: underline;"
                    v-if="isExpandable" class="cursor-pointer read-more-label" @click="toggleExpand">
                    {{ isExpanded ? 'Show less' : 'Read more' }}
                </span>
            </div>
        </div>
    </div>
</template>


<script lang="ts">
import { defineComponent } from 'vue'
import type { GuideReview } from '@/types/GuideReview'
import avatarPic from '@/assets/images/HikerMaleAvatar.jpg'

export default defineComponent({
    name: 'GuideReviewCard',
    props: {
        review: {
            type: Object as () => GuideReview,
            required: true,
        },
        maxLength: {
            type: Number,
            default: 225
        }
    },
    emits: ['show-carousel'],
    data() {
        return {
            avatarImage: avatarPic,
            isExpanded: false
        }
    },
    computed: {
        isExpandable() {
            if (!this.review.content) return false
            return (this.review.content.length > this.maxLength && this.review.mainPicture)
        },
        truncatedReviewContent() {
            if (!this.review.content) return ''
            if (this.review.content.length <= this.maxLength || !this.review.mainPicture) return this.review.content
            return this.review.content.substring(0, this.maxLength) + '...'
        }
    },
    methods: {
        toggleExpand() {
            this.isExpanded = !this.isExpanded
        },
        onPictureClick(id: number) {
            this.$emit('show-carousel', id)
        }
    }
})
</script>



<style scoped lang="scss">
@use '@/styles/settings';

.review-card {
    overflow: hidden;
    position: relative;
}

.review-details {
    padding-right: 1rem;
}

.guide-review-card-image {
    border-radius: 5%;
    height: 12rem;
}

.review-photos {
    float: right;
    width: 33%;
    margin-left: 1rem;
    margin-bottom: 0.5rem;
}

@include settings.mobile {

    .guide-review-card-image {
        border-radius: 5%;
        height: auto;
    }
}
</style>
