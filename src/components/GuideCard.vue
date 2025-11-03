<template>
    <v-skeleton-loader v-if="!guide" type="h3" />
    <v-card class="pa-5 rounded-xl" :style="{ width, height }" variant="flat" color="tertiary">

    <div class="text-text_color card-body" style="width: 84%; height: 5rem; place-self: center; margin-bottom: 3rem;">
        <v-container class="avatar-info">
            <GuideAvatar class="avatar mb-1" :id="guide.id"  size="5.5rem" :image="guide.avatar" />

            <div class="name pl-5" style="height: 4rem;">
               <h3> {{ guide.nickname }} </h3>
            </div>

            <div class="info pl-5">
                <PerDaySalary :amount="guide.minimumDailyRate" :currency="guide.feeCurrency" />
                <TrekFrameRating :rating="guide.rating" :reviews="guide.reviewNumber" />
            </div>
        </v-container>

        <div style="font-size: small; height: 2rem;">
            {{ guide.description }}
        </div>

        <v-container fluid class="chips-flex">
            <BigChip append-icon="$world">
                <span class="chip-body"> {{ LanguageUtils.getName(guide.primaryLanguage) }} </span><br>
                <span v-if="guide.secondaryLanguage" class="chip-body">{{ LanguageUtils.getName(guide.secondaryLanguage) }} </span>
                <span v-else> &nbsp; </span>
            </BigChip>
            <BigChip :header="guide.experience.toString()" class="text-center font-weight-bold">
                <span class="chip-body"> years experience </span>
            </BigChip>
            <BigChip :header="guide.treksDone.toString()" class="text-center font-weight-bold">
                <span class="chip-body"> treks done </span>
            </BigChip>
        </v-container>

        <v-btn class="text-none text-decoration-underline font-weight-bold" variant="text"
               :to="{ name: '/GuidePage', params: { id: guide.id, }}" >
           Details
        </v-btn>

    </div>
  </v-card>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import type { PropType } from 'vue'
import type { GuideProfile, GuideProfilePrimaryLanguageEnum, GuideProfileSecondaryLanguageEnum } from '@/types/GuideProfile'
import  { LanguageUtils } from '@/types/Enums'

export default defineComponent({
    name: 'GuideCard',
    components: {  },
    props: {
        guide: {
          type: Object as () => GuideProfile,
          required: true
        },
        width: {
          type: String,
          default: '100%'
        },
        height: {
          type: String,
          default: 'auto'
        }
    },
    setup() {
       return {
         LanguageUtils,
        }
    },
})
</script>

<style scoped lang="scss">

.avatar-info {
    display: grid;
    grid-template-columns: auto 1fr;
    grid-template-rows: auto 1fr;
    grid-template-areas:
        "avatar name"
        "avatar info";
}

.avatar {
    grid-area: avatar;
    align-self: anchor-center;
}

.name {
    grid-area: name;
}

.info {
    grid-area: info;
    align-content: flex-end;
}

.chips-flex {
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.1rem;
    justify-content: space-between;
}

.chips-flex>* {
    flex: 1 1 calc(32% - 0.5rem);
    max-width: 11rem;
    padding-inline-start: 0px;
    justify-content: center;
}

.card-body {
  display: grid;
  grid-template-columns: auto;
  grid-template-rows: auto auto auto auto auto;
  height: 100%;
  gap: 1rem;
}

.chip-body {
  font-size: 0.8em;
  font-weight: 500;
  line-height: 1;
}

::v-deep(.v-card-item) {
  padding: 0px;
  grid-template-areas: "content";
  justify-content: center;
}

::v-deep(.v-card-item__append) {
  padding: 0px;
  padding-inline-start: initial;
}

::v-deep(.v-card > span) {
  font-size: larger;
}

::v-deep(.big-chip) {
    gap: 0.25rem;
}

::v-deep(.v-divider) {
  opacity: 0.6;
}

</style>
