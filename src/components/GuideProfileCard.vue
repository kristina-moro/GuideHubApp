<template>
  <v-form v-show="dataFetched" ref="formRef" v-model="formIsValid">
    <div style="width: 800px; justify-self: center; display: flex; gap: 60px;">
      <div class="avatar-section">
        <EditableAvatar class="avatar  mb-1" size="120" :image="`${guideInfo.avatar}`" profile-type="guide" />
      </div>

      <div style="flex-grow: 1; width: 100%;">
        <p style="font-weight: 650; font-size: 20px;">Name</p>
        <v-textarea v-model="guideInfo.name" rows="1" variant="outlined" no-resize
                    :rules="[requiredRule, maxLengthRule(30)]"></v-textarea>

        <p style="font-weight: 650; font-size: 20px;">Surname</p>
        <v-textarea v-model="guideInfo.surname" rows="1" variant="outlined" no-resize
                    :rules="[requiredRule, maxLengthRule(30)]"></v-textarea>

        <p style="font-weight: 650; font-size: 20px;">Nickname</p>
        <v-textarea v-model="guideInfo.nickname" rows="1" variant="outlined" no-resize
                    placeholder="Your preferred name to show on the site"
                    persistent-placeholder
                    :rules="[requiredRule, maxLengthRule(50), nicknameAvailableRule]"></v-textarea>

        <p style="font-weight: 650; font-size: 20px;">About you message</p>
        <v-textarea v-model="guideInfo.description" rows="2" variant="outlined" no-resize
                    placeholder="Write a short slogan or greeting (e.g. ‘Friendly mountain expert turning your hikes into unforgettable stories’)"
                    persistent-placeholder
                    :rules="[requiredRule, maxLengthRule(150)]"></v-textarea>
        <v-textarea v-model="guideInfo.about" rows="10" variant="outlined" no-resize
                    placeholder="Share at least 2–3 sentences about your experience and what makes your tours unique"
                    persistent-placeholder
                    :rules="[requiredRule, maxLengthRule(1000)]"></v-textarea>

        <p style="font-weight: 650; font-size: 20px;">Your languages</p>
        <v-combobox v-model="languageModel" :items="languageItems" :rules="[countSelected]"
                    variant="outlined" clearable multiple />

        <p style="font-weight: 650; font-size: 20px;">Year of issuance of your first guide license</p>
        <v-text-field v-model="guideInfo.firstGuideLicenceIssued" type="number" min="2000" variant="outlined" :rules="[requiredRule, positiveIntegerRule]"/>

        <p style="font-weight: 650; font-size: 20px;">Your daily rate starts from (in USD)</p>
        <v-text-field v-model="guideInfo.minimumDailyRate" type="number" min="15" variant="outlined"
                      :rules="[requiredFeeRule, positiveIntegerRule, minFeeRule]"></v-text-field>

        <div style="display: flex; justify-content: flex-end;">
          <v-btn class="ml-auto text-none rounded-lg mt-3" height="3rem" color="primary" variant="flat" @click="handleApply">
            Save
          </v-btn>
        </div>
      </div>
    </div>
  </v-form>
</template>

<script lang="ts">

import { defineComponent, ref, computed, onMounted } from 'vue'
import type { PropType } from 'vue'
import profileApi from '@/api/profileApi'
import type { GuideProfile } from '@/types/GuideProfile'
import { GuideProfilePrimaryLanguageEnum, GuideProfileSecondaryLanguageEnum } from '@/types/GuideProfile'
import { LanguageEnum, LanguageUtils } from '@/types/Enums'
import { getPatchData } from '@/utils/ObjectUtils'
import useVuelidate from '@vuelidate/core'
import { required, minValue, helpers, maxLength, integer } from '@vuelidate/validators'
import { toast } from 'vue-sonner'

export default defineComponent({
  name: 'GuideProfileCard',
  props: {
      isNew: {
          type: Boolean,
          required: true
      }
  },
  setup(props) {
    const showSignInDialog = ref(false)
    const nextPage = ref<string | undefined>()
    const originalGuideInfo = ref<GuideProfile>({} as GuideProfile)
    const guideInfo = ref<GuideProfile>({} as GuideProfile)

    const languageItems = Object.values(LanguageEnum)
    const languageModel = ref<string[]>([])
    type LanguageCode = keyof typeof LanguageEnum

    const formRef = ref<any>(null)
    const formIsValid = ref(true)
    const dataFetched = ref(false)

    const requiredRule = (v: string) => !!v || 'Required'
    const maxLengthRule = (max: number) => (v: string) =>
      !v || v.length <= max || `Max ${max} characters`

    const countSelected = (v: any[]) =>
      v && (v.length > 0 && v.length < 3) || 'Please select one or two languages'

    const requiredFeeRule = (v: any) =>
      v !== null && v !== undefined && v !== '' || 'Required'

    const positiveIntegerRule = (v: any) =>
      Number.isInteger(Number(v)) && Number(v) > 0 || 'Only positive whole numbers allowed'

    const minFeeRule = (v: any) =>
      Number(v) >= 15 || 'Minimum fee is 15 USD'

    const nicknameAvailableRule = async (nickname: string) => {
        if (!nickname) return true
        try {
          const available = await profileApi.isNicknameAvailable(nickname)
          return available || 'This nickname is already taken'
        } catch (err) {
            console.error(err)
            return 'Error checking nickname'
        }
    }

    const rules = computed(() => ({
      name: { required, maxLength: maxLength(30) },
      surname: { required, maxLength: maxLength(30) },
      nickname: { required, maxLength: maxLength(50) },
      description: { required, maxLength: maxLength(150) },
      about: { required, maxLength: maxLength(1000) },
      minimumDailyRate: {
        required,
        integer,
        minValue: minValue(15),
      },
      firstGuideLicenceIssued: {
        required,
        integer,
        minValue: minValue(2000),
      },
      languageModel: {
        required: helpers.withMessage('Please select at least one language', (value) => {
          return Array.isArray(value) && value.length > 0
        }),
      },
    }))

    const v$ = useVuelidate(rules, computed(() => ({
      name: guideInfo.value.name,
      surname: guideInfo.value.surname,
      nickname: guideInfo.value.nickname,
      description: guideInfo.value.description,
      about: guideInfo.value.about,
      minimumDailyRate: guideInfo.value.minimumDailyRate,
      firstGuideLicenceIssued: guideInfo.value.firstGuideLicenceIssued,
      languageModel: languageModel.value,
    })))

    function saveDataForPatch(data: GuideProfile) {
      guideInfo.value = structuredClone(data)

      if (!props.isNew) {
        originalGuideInfo.value = structuredClone(data)
      }

      languageModel.value.splice(0)

      if (guideInfo.value.primaryLanguage) {
        const languageName = LanguageUtils.getName(guideInfo.value.primaryLanguage)
        if (languageName) {
          languageModel.value.push(languageName)
        }
      }

      if (guideInfo.value.secondaryLanguage) {
        const languageName = LanguageUtils.getName(guideInfo.value.secondaryLanguage)
        if (languageName) {
          languageModel.value.push(languageName)
        }
      }
    }

    onMounted(async () => {
      const data = await profileApi.getGuideProfile()
      dataFetched.value = true
      saveDataForPatch(data)
    });

    const handleApply = async () => {
      const result = await formRef.value?.validate()

      if (!result?.valid) {
        toast.error("Please correct the highlighted fields before applying")
        return
      }

      const codes = languageModel.value.map(name => LanguageUtils.getCode(name))
      guideInfo.value.primaryLanguage = codes[0] as GuideProfilePrimaryLanguageEnum ?? GuideProfilePrimaryLanguageEnum.En
      guideInfo.value.secondaryLanguage = codes[1] as GuideProfilePrimaryLanguageEnum ?? undefined

      const patchData = getPatchData(originalGuideInfo.value, guideInfo.value)
      if (Object.keys(patchData).length === 0) return

      try {
          const updatedProfile = await profileApi.patchGuideProfile(patchData)
          toast.message("Your data was successfully updated")
          saveDataForPatch(updatedProfile)
      } catch (err) {
          console.error(err)
          toast.error("Failed to update profile")
      }
    }

    return {
      formRef,
      guideInfo,
      nextPage,
      showSignInDialog,
      languageItems,
      languageModel,
      handleApply,
      requiredRule,
      maxLengthRule,
      countSelected,
      requiredFeeRule,
      positiveIntegerRule,
      minFeeRule,
      nicknameAvailableRule,
      formIsValid,
      dataFetched,
    }
  }
})

</script>

<style scoped lang="scss">
.avatar-section {
  position: relative;
  width: 120px;
  height: 120px;
  flex-shrink: 0;
  margin-left: -60px;
}
</style>
