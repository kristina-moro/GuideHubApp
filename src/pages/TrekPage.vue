<template>
    <div class="trek-page">
        <TrekName class="trek-page-name" :trek="trekData" />
        <TrekMainFrame :trek="trekData" class="trek-page-image-card" />

        <div class="trek-page-statistics text-text_color">
            <h3>Statistics</h3>
            <v-container fluid class="chips-flex">
                <BigChip header="Difficulty">
                    <span class="text-primary">
                        {{ trekData?.level ? trekData.level.charAt(0).toUpperCase() + trekData.level.slice(1) : '' }}
                    </span>
                </BigChip>
                <BigChip header="Max. height">
                    <span>{{ trekData?.altitude }} m</span>
                </BigChip>
                <BigChip header="Duration">
                    <span>{{ trekData?.days }} days</span>
                </BigChip>
                <BigChip header="Distance">
                    <span>{{ trekData?.days }} km</span>
                </BigChip>
            </v-container>
        </div>

        <div class="trek-page-about text-text_color">
            <h3>About</h3>
            <span>
                {{ trekData?.description }}
            </span>
        </div>

        <h2 class="guide-section-header">
            JOIN THE GROUP OR PLAN YOUR OWN TREKKING
        </h2>

        <div class="guide-page-content d-flex">
            <v-col>
                <v-row>
                    <GuideCalendarCard style="width: 100%;" :calendarData="[]"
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

        <SignInDialog v-model:try-open="showSignInDialog" :nextPage="nextPage" />
    </div>
</template>

<script lang="ts">
import trekApi from '@/api/trekApi'
import type { RangePayload } from '@/components/GuideCalendarCard.vue';
import router from '@/router'
import type { CalendarEvent } from '@/types/CalendarEvent';
import type { Trek } from '@/types/Trek'
import { defineComponent, ref, onMounted } from 'vue'
import { oidcService } from '@/auth/OidcService'
import { toast } from 'vue-sonner'

export default defineComponent({
    name: 'TrekPage',
    components: {  },
    setup() {
        const trekData = ref<Trek | null>(null);
        const images = ref<string[] | null>(null);
        const loading = ref<boolean>(false)
        const error = ref<string | null>(null)
        const calendarEvent = ref<RangePayload | CalendarEvent | null>(null)
        const nextPage = ref<string | undefined>()
        const showSignInDialog = ref(false)

        const fetchTreks = async () => {
            loading.value = true;
            error.value = null;
            try {
                trekData.value = await trekApi.getTrek((router.currentRoute.value.params as any).id)
                images.value = trekData?.value?.pictures?.map(id => `${import.meta.env.VITE_API_URL}treks/${trekData.value?.id}/image/${id}`)
            } catch (err) {
                console.error(err)

            } finally {
                loading.value = false;
            }
        };

        onMounted(() => {
            fetchTreks()
        })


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

        return {
            trekData,
            images,
            loading,
            error,
            notifications: false,
            sound: true,
            widgets: false,
            calendarEvent,
            showSignInDialog,
            nextPage,
            handleReserve,
        }
    },
    data() {
        return {
            baseUrl: import.meta.env.VITE_API_URL
        }
    },
});
</script>


<style lang="scss">
@use '@/styles/settings';

.trek-page {
    display: grid;
    gap: 2rem;
    margin-top: 2rem;
}

.trek-page-name {
    width: 80%;
    place-self: center;
}

.trek-page-statistics {
    width: 80%;
    place-self: center;
    display: grid;
    gap: 1rem;
}

.trek-page-about {
    width: 80%;
    place-self: center;
    display: grid;
    gap: 1rem;
}

.trek-page-image-card {
    margin-top: 2rem;

    width: 100%;
    place-self: center;
    height: 44rem;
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


@include settings.mobile {
    .chips-flex>* {
        flex: 1 1 calc(100% - 1rem);
        max-width: 9rem;
    }

    .trek-page-image-card {
        margin-top: 2rem;
    }
}
</style>
