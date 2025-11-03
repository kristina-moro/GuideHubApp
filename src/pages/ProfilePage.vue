<template>
  <template v-if="userInfo?.type == UserInfoTypeEnum.Guide || userInfo?.type == UserInfoTypeEnum.Hiker">
    <GuideProfileCard v-if="userInfo?.type == UserInfoTypeEnum.Guide" :isNew="userInfo?.id == null" />
    <HikerProfileCard v-else />
  </template>

  <SignInDialog v-model:open="showSignInDialog" :nextPage="nextPage" />

  <v-overlay
      v-model="showChooseUserTypeDialog"
      absolute
      class="d-flex align-center justify-center"
    >
      <div class="dialog">
        <h2 class="title">
          To get started, could you tell us whether you’re a Hiker or a Guide?
        </h2>
        <div class="buttons">
          <button class="btn" @click="onUserTypeSelected(UserInfoTypeEnum.Hiker)">
            I'm a hiker
          </button>
          <button class="btn" @click="onUserTypeSelected(UserInfoTypeEnum.Guide)">
            I'm a guide
          </button>
        </div>
      </div>
    </v-overlay>

</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted } from 'vue'
import userApi from '@/api/userApi'
import { oidcService } from '@/auth/OidcService'
import router from '@/router'
import type { UserInfo } from '@/types/UserInfo'
import { UserInfoTypeEnum } from '@/types/UserInfo'

export default defineComponent({
    name: 'ProfilePage',
    setup() {
        const showSignInDialog = ref(false)
        const showChooseUserTypeDialog = ref(false)

        async function onUserTypeSelected(type: UserInfoTypeEnum) {
          await userApi.setType(type)
          userInfo.value = {
            ...userInfo.value!,
            type,
          }
          showChooseUserTypeDialog.value = false
        }

        const nextPage = ref<string | undefined>()
        const userInfo = ref<UserInfo | null>(null)

        async function init() {
            const isAuth = await oidcService.isAuthenticated()
            nextPage.value = router.resolve({ name: '/ProfilePage' }).href

            if (!isAuth) {
                showSignInDialog.value = true
                return
            }

            userInfo.value = await userApi.getUser()
            if (!userInfo.value?.type) {
                showChooseUserTypeDialog.value = true
            }
        }

        onMounted(init)

        return {
            userInfo,
            nextPage,
            showSignInDialog,
            UserInfoTypeEnum,
            showChooseUserTypeDialog,
            onUserTypeSelected,
        }
    }
})
</script>

<style scoped>
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}
.dialog {
  background: white;
  border-radius: 8px;
  padding: 24px;
  width: 320px;
  text-align: center;
  margin: auto;
}
.title {
  margin-bottom: 16px;
  font-size: 1.25rem;
}
.buttons {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}
.btn {
  flex: 1;
  padding: 8px 0;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  background-color: #2d8cf0;
  color: white;
  transition: background-color 0.2s;
}
.btn:hover {
  background-color: #1c6bb8;
}
</style>
