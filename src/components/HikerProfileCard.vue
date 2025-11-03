<template >
  <v-form v-show="dataFetched" ref="formRef" v-model="formIsValid"  >
    <div style="width: 650px; justify-self: center; margin-left: 150px;">
      <div class="avatar-section">
        <EditableAvatar
          class="avatar mb-1"
          size="120"
          :image="hikerInfo.avatar"
          profile-type="hiker"
        />
      </div>
      <div style="margin-top: -100px;">
        <p style="font-weight: 650; font-size: 20px;"> Your preferred name on the site </p>
        <v-textarea v-model="hikerInfo.nickname" rows="1" variant="outlined" no-resize
                    :rules="[requiredRule, maxLengthRule(50)]"></v-textarea>

        <p style="font-weight: 650; font-size: 20px;"> About you message </p>
        <v-textarea v-model="hikerInfo.description" rows="1" variant="outlined" no-resize
                    :rules="[maxLengthRule(150)]"></v-textarea>
        <v-textarea v-model="hikerInfo.about" rows="10" variant="outlined" no-resize
                    :rules="[maxLengthRule(1000)]"></v-textarea>

        <p style="font-weight: 650; font-size: 20px;"> Country </p>
        <v-text-field v-model="hikerInfo.country" variant="outlined" :rules="[maxLengthRule(50)]"></v-text-field>

        <p style="font-weight: 650; font-size: 20px;"> Your languages </p>
        <v-combobox v-model="languageModel" :items="languageItems" :rules="[countSelected]"
                    variant="outlined" clearable multiple />

        <v-btn class="ml-auto text-none rounded-lg mt-3" height="3rem" color="black" variant="flat" @click="handleApply">
          Apply
        </v-btn>
      </div>
    </div>
  </v-form>
</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted } from 'vue'
import type { PropType } from 'vue'
import profileApi from '@/api/profileApi'
import {
  HikerProfilePrimaryLanguageEnum,
  HikerProfileSecondaryLanguageEnum,
  type HikerProfile
} from '@/types/HikerProfile'
import { LanguageEnum, LanguageUtils } from '@/types/Enums'
import { getPatchData } from '@/utils/ObjectUtils'
import useVuelidate from '@vuelidate/core'
import { required, minValue, helpers, maxLength, integer } from '@vuelidate/validators'
import { toast } from 'vue-sonner'

export default defineComponent({
  name: 'HikerProfileCard',
  setup() {
    const showSignInDialog = ref(false)
    const nextPage = ref<string | undefined>()
    const originalHikerInfo = ref<HikerProfile>({} as HikerProfile)
    const hikerInfo = ref<HikerProfile>({} as HikerProfile)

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

    const rules = computed(() => ({
      nickname: { required, maxLength: maxLength(50) },
      description: { maxLength: maxLength(150) },
      about: { maxLength: maxLength(1000) },
      country: { maxLength: maxLength(50) },
      languageModel: {
        required: helpers.withMessage('Please select at least one language', (value) => {
          return Array.isArray(value) && value.length > 0
        }),
      },
    }))

    const v$ = useVuelidate(rules, computed(() => ({
      nickname: hikerInfo.value.nickname,
      description: hikerInfo.value.description,
      about: hikerInfo.value.about,
      country: hikerInfo.value.country,
      languageModel: languageModel.value,
    })))

    function saveDataForPatch(data: HikerProfile) {
      hikerInfo.value = structuredClone(data)
      originalHikerInfo.value = structuredClone(data)

      languageModel.value.splice(0)

      if (hikerInfo.value.primaryLanguage) {
        const languageName = LanguageUtils.getName(hikerInfo.value.primaryLanguage)
        if (languageName) {
          languageModel.value.push(languageName)
        }
      }

      if (hikerInfo.value.secondaryLanguage) {
        const languageName = LanguageUtils.getName(hikerInfo.value.secondaryLanguage)
        if (languageName) {
          languageModel.value.push(languageName)
        }
      }
    }

    onMounted(async () => {
      const data = await profileApi.getHikerProfile()
      dataFetched.value = true
      saveDataForPatch(data)
    })

    const handleApply = async () => {
      v$.value.$touch()

      if (v$.value.$error) {
        toast.message("Some data hasn't passed validation. Cannot apply your changes")
        console.log('Form not valid', v$.value)
        return
      }

      const codes = languageModel.value.map(name => LanguageUtils.getCode(name))
      hikerInfo.value.primaryLanguage = codes[0] as HikerProfilePrimaryLanguageEnum
      hikerInfo.value.secondaryLanguage = codes[1] as HikerProfileSecondaryLanguageEnum ?? undefined

      const patchData = getPatchData(originalHikerInfo.value, hikerInfo.value)
      await profileApi.patchHikerProfile(patchData)
      toast.message("Your data was successfully updated")
      saveDataForPatch(JSON.parse(JSON.stringify(hikerInfo.value)))
    }


    return {
      hikerInfo,
      nextPage,
      showSignInDialog,
      languageItems,
      languageModel,
      handleApply,
      requiredRule,
      maxLengthRule,
      countSelected,
      formIsValid, dataFetched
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
  margin-left: -150px;
}
</style>
