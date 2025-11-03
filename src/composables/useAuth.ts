import { ref, computed } from 'vue'
import { oidcService } from '@/auth/OidcService'
import type { User } from 'oidc-client-ts'
import userApi from '@/api/userApi'
import type { UserInfo } from '@/types/UserInfo'
import { UserInfoTypeEnum } from '@/types/UserInfo'

const isAuthenticated = ref(false)
const currentUser = ref<User | null>(null)
const currentUserInfo = ref<UserInfo | null>(null)

async function checkAuth() {
  isAuthenticated.value = await oidcService.isAuthenticated()
  if (isAuthenticated.value) {
    currentUser.value = await oidcService.getUser()
    await fetchUserInfo()
  } else {
    currentUser.value = null
    currentUserInfo.value = null
  }
}

async function fetchUserInfo() {
  if (!currentUser.value || currentUserInfo.value) return

  try {
    currentUserInfo.value = await userApi.getUser()
  } catch (e) {
    console.error("Couldn't find user", e)
    currentUserInfo.value = null
  }
}

function initAuthWatchers() {
  oidcService.userManager.events.addUserLoaded(async user => {
    currentUser.value = user
    isAuthenticated.value = true
    await fetchUserInfo()
  })

  oidcService.userManager.events.addUserUnloaded(() => {
    currentUser.value = null
    isAuthenticated.value = false
    currentUserInfo.value = null
  })
}

initAuthWatchers()
checkAuth()

const isGuide = computed(() =>
  isAuthenticated.value &&
  currentUserInfo.value?.type === UserInfoTypeEnum.Guide &&
  currentUserInfo.value?.id != null
)

const isHiker = computed(() =>
  isAuthenticated.value &&
  currentUserInfo.value?.type === UserInfoTypeEnum.Hiker &&
  currentUserInfo.value?.id != null
)

export function useAuth() {
  return {
    isAuthenticated,
    currentUser,
    currentUserInfo,
    checkAuth,
    fetchUserInfo,
    isGuide,
    isHiker,
  }
}
