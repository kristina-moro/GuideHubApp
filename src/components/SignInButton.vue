<template>
    <v-btn-group class="elevation-0" density="comfortable" rounded="pill" divided>
        <v-btn @click="handleSignIn" variant="flat">
            <template v-if="isAuthenticated && currentUser?.profile.picture">
                <v-img :src="currentUser?.profile.picture" width="24" height="24"
                    style="border-radius: 50%; margin-right: 8px;" />
            </template>

            <template v-else-if="isAuthenticated">
                <v-icon icon="$accountOutline" style="margin-right: 8px;" />
            </template>

            <template v-else>
                <v-icon icon="$accountOutline" style="margin-right: 8px;" />
            </template>

            <div class="text-none font-weight-regular">
                {{ !isAuthenticated ? "Sign in" : currentUser?.profile.name }}
            </div>
        </v-btn>

        <v-btn size="small" icon>
            <v-icon icon="$menuDown"></v-icon>

            <v-menu activator="parent" location="bottom end" transition="fade-transition">
                <v-list density="compact" rounded="lg" slim>
                    <slot></slot>
                    <v-list-item v-if="isAuthenticated" title="Sign out" @click="handleSignOut" />
                </v-list>
            </v-menu>
        </v-btn>

        <SignInDialog  v-model:try-open="showSignInDialog"  />

    </v-btn-group>

</template>

<script lang="ts">
import { defineComponent, inject, ref } from 'vue'
import type { User } from 'oidc-client-ts'
import { oidcService } from '@/auth/OidcService'

export default defineComponent({
  name: 'SignInButton',
  setup() {
    const auth = inject<ReturnType<typeof import('@/composables/useAuth').useAuth>>('auth')
    const showSignInDialog = ref(false)

    async function handleSignIn() {
      if (!auth?.isAuthenticated.value) {
        showSignInDialog.value = true
      }
    }

    async function handleSignOut() {
      if (auth?.isAuthenticated.value) {
        await oidcService.signoutPopup()
      }
    }

    return {
      showSignInDialog,
      handleSignIn,
      handleSignOut,
      isAuthenticated: auth?.isAuthenticated,
      currentUser: auth?.currentUser
    }
  }
})
</script>
