<template>
    <div style="gap: 1rem;">

        <v-card style="justify-self: right; margin-right: 7.5%;" variant="text">
            <HeartFavorite :isFavourite="guideData?.isFavourite" text="Add to favourites"
                @update:isFavourite="onFavouriteToggle" />
        </v-card>

        <v-card class="pa-5 rounded-xl guide-header-area text-text_color" variant="flat" color="tertiary">
            <h1 class="guide-name"> GUIDE:<br> {{ guideData?.name?.toUpperCase() }}</h1>
            <v-btn class="guide-button text-none rounded-lg" height="3rem" color="primary" variant="flat">
                Send message
            </v-btn>
        </v-card>

        <h2 class="guide-section-header">
            ABOUT GUIDE
        </h2>
        <v-card class="guide-greeting-area pa-5 rounded-xl text-text_color" variant="flat" color="tertiary">
            <div class="guide-greeting">
                <v-img v-if="guideData?.photo" :src="`data:image/png;base64,${guideData?.photo}`"
                    @click="onGuidePhotoClick()" class="guide-photo cursor-pointer" style="border-radius: 5%;" />
                <h3 style="margin-bottom: 0.7rem; font-size: x-large;">{{ guideData?.description }}</h3>
                <p class="guide-page-about">{{ guideData?.about }}</p>
            </div>
        </v-card>

        <div class="text-text_color" style="width: 84%; place-self: center; margin-bottom: 3rem;">
            <h3 style="font-size: x-large; margin-bottom: 1rem;">Information</h3>
            <v-container fluid class="chips-flex">
                <BigChip header="Cost">
                    <span class="text-primary" style="color: #D33753; line-height: 1.3;">
                        from <br> ${{ guideData?.minimumDailyRate }}/day
                    </span>
                </BigChip>
                <BigChip header="Languages">
                    <span>{{ guideData?.primaryLanguage }} </span>
                    <span v-if="guideData?.secondaryLanguage">{{ guideData?.secondaryLanguage }} </span>
                </BigChip>
                <BigChip header="Experience">
                    <span>{{ guideData?.experience }} years</span>
                </BigChip>
                <BigChip header="Treks done">
                    <span>{{ guideData?.treksDone }}</span>
                </BigChip>
            </v-container>
        </div>

        <h2 class="guide-section-header">
            GUIDE TREKS
        </h2>
        <GuideTreksCard v-if="guideTreksData" :treksData="guideTreksData" />

        <h2 class="guide-section-header">
            GUIDE CALENDAR
        </h2>

        <div class="guide-page-content d-flex">
            <v-col>
                <v-row>
                    <GuideCalendarCard style="width: 100%;" :calendarData="guideCalendarData || []"
                        @range="(value: RangePayload | CalendarEvent | null) => calendarEvent = value" />
                </v-row>
                <v-row>
                    <v-btn class="ml-auto text-none rounded-lg mt-3" height="3rem" color="primary" variant="flat"
                        @click="handleReserve">
                        Reserve
                    </v-btn>
                </v-row>
            </v-col>
        </div>

        <h2 class="guide-section-header">
            REVIEWS
        </h2>
        <GuideReviewsCard v-if="guideReviewsData" :reviewsData="guideReviewsData" />

        <h2 class="guide-section-header">
            LICENCES & CERTIFICATION
        </h2>
        <GuideCertificatesCard v-if="guideCertificatesData" :certificatesData="guideCertificatesData" />
    </div>

    <SignInDialog v-model:try-open="showSignInDialog" :nextPage="nextPage" />

    <FullscreenCarousel v-model:images="imageList" v-model:show-full-screen="showFullScreen"
        v-model:current-index="currentIndex" />
</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted } from 'vue'
import guideApi from '@/api/guideApi'
import { oidcService } from '@/auth/OidcService'
import type { GuideProfile } from '@/types/GuideProfile'
import type { TreksResponse } from '@/types/TreksResponse'
import type { GuideReviewResponse } from '@/types/GuideReviewResponse'
import type { CalendarEvent } from '@/types/CalendarEvent'
import type { GetCertificateResponse } from '@/types/GetCertificateResponse'
import { toast } from 'vue-sonner'
import router from '@/router'
import type { RangePayload } from '@/components/GuideCalendarCard.vue'

export default defineComponent({
    name: 'GuidePage',
    setup() {
        const guideData = ref<GuideProfile | null>(null)
        const guideTreksData = ref<TreksResponse | null>(null)
        const guideReviewsData = ref<GuideReviewResponse | null>(null)
        const guideCalendarData = ref<Array<CalendarEvent> | null>(null)
        const guideCertificatesData = ref<GetCertificateResponse | null>(null)
        const loading = ref<boolean>(false)
        const error = ref<string | null>(null)
        const showSignInDialog = ref(false)
        const guideImageIds = ref<string[] | null>(null)
        const showFullScreen = ref(false)
        const currentIndex = ref(0)
        const calendarEvent = ref<RangePayload | CalendarEvent | null>(null)
        const nextPage = ref<string | undefined>()

        const guideId = (router.currentRoute.value.params as any).id

        async function doFetch<T>(fetchFn: () => Promise<T>, targetRef: { value: T | null }) {
            loading.value = true
            error.value = null
            try {
                const result = await fetchFn()
                targetRef.value = result
            } catch (err: any) {
                error.value = err
            } finally {
                loading.value = false
            }
        }

        const handleReserve = async () => {
            const isAuth = await oidcService.isAuthenticated()

            if (!isAuth) {
                if (calendarEvent.value) {
                    localStorage.setItem('reservation-request', JSON.stringify(calendarEvent.value))

                    nextPage.value = router.resolve({ name: '/ReservationRequestPage' }).href
                }

                showSignInDialog.value = true

                return
            }

            if (!calendarEvent.value) {
                toast.message('Please specify a date using the calendar')
                return
            }

            localStorage.setItem('reservation-request', JSON.stringify(calendarEvent.value))

            router.push({ name: '/ReservationRequestPage' })
        }

        const fetchGuide = async () => doFetch(() => guideApi.getGuide(guideId), guideData)
        const fetchGuideTreks = async () => doFetch(() => guideApi.getGuideTreks(guideId), guideTreksData)
        const fetchGuideReviews = async () => doFetch(() => guideApi.getGuideReviews(guideId), guideReviewsData)
        const fetchGuideCalendar = async () => doFetch(() => guideApi.getGuideCalendar(guideId), guideCalendarData)
        const fetchGuideCertificates = async () => doFetch(() => guideApi.getGuideCertificates(guideId), guideCertificatesData)
        const fetchGuideImageIds = async () => doFetch(() => guideApi.getGuideImageIds(guideId), guideImageIds)

        const onFavouriteToggle = async () => {
            const isAuth = await oidcService.isAuthenticated()

            if (!isAuth) {
                showSignInDialog.value = true
                return
            }

            if (!guideData.value)
                return

            guideData.value.isFavourite = !guideData.value.isFavourite

            if (guideData.value.isFavourite) {
                await guideApi.addGuideInFavourites(guideData.value.id)
            } else {
                await guideApi.deleteGuideFromFavourites(guideData.value.id)
            }
        }

        const onGuidePhotoClick = async () => {
            fetchGuideImageIds()
            currentIndex.value = 0
            showFullScreen.value = true
        }

        const imageList = computed(() => {
            var ids = guideImageIds.value ?? []
            return ids.map(id =>
                `${import.meta.env.VITE_API_URL}guides/images/${id}`
            )
        })

        onMounted(() => {
            fetchGuide()
            fetchGuideTreks()
            fetchGuideReviews()
            fetchGuideCalendar()
            fetchGuideCertificates()
        })

        return {
            guideData,
            imageList,
            guideTreksData,
            guideReviewsData,
            guideCalendarData,
            guideCertificatesData,
            loading,
            error,
            showSignInDialog,
            onFavouriteToggle,
            handleReserve,
            onGuidePhotoClick,
            showFullScreen,
            currentIndex,
            calendarEvent,
            nextPage,
        }
    }
})
</script>

<style lang="scss">
@use '@/styles/settings';


.guide-page-card {
    margin-top: 2rem;
    margin-bottom: 2rem;
    width: 100%;
    place-self: center;
    display: grid;
    gap: 1rem;
}

.guide-section-header {
    margin-left: 1rem;
    margin-top: 1rem;
    margin-bottom: 1rem;
}

.guide-page-content {
    width: 85%;
    justify-self: center;
}

.chips-flex {
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    justify-content: space-between;
}

.chips-flex>* {
    flex: 1 1 calc(25% - 1rem);
    max-width: 9rem;
}

.guide-header-area {
    width: 85%;
    display: grid;
    grid-template-columns: 70% auto;
    grid-template-rows: auto;
    grid-template-areas:
        "guide-name guide-button";
    justify-self: center;
    margin-bottom: 2rem;
}

.guide-greeting-area {
    width: 85%;
    margin: 0 auto 2rem;
}

.guide-greeting {
    overflow: hidden;
}

.guide-photo {
    float: right;
    width: 40%;
    margin-left: 1rem;
    margin-bottom: 1rem;
}

.guide-button {
    grid-area: "guide-button";
    max-width: 250px;
    align-self: self-start;
    justify-self: right;
    margin-right: 0%;
}

@include settings.mobile-max-width(500px) {
    .guide-photo {
        float: none;
        display: block;
        width: 100%;
        margin: 0 auto 1rem;
    }
}
</style>
