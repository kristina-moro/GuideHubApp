<template>
  <v-dialog v-model="isOpen" transition="dialog-bottom-transition" fullscreen>
    <v-card class="text-text_color" color="tertiary">
      <div class="sign-in-dialog-grid">
        <v-img class="sign-in-dialog-image" src="@/assets/images/mountain.jpg?inline" cover
          style="pointer-events: none; user-select: none;" />
        <v-container fluid class="d-flex flex-wrap justify-center" style="align-items: center; margin-top: -5rem;">
          <v-card class="sign-in-dialog-form" variant="text" transparent>
            <div class="sign-in-dialog-card">
              <div>
                <h2 style="font-size: 32px; text-transform: uppercase;">forward to adventure</h2>
                <div class="text-second_text">
                  Let’s go together! Please enter your details
                </div>
              </div>
              <v-btn class="text-none rounded-lg" color="primary" variant="flat" height="3rem" width="90%"
                @click="handleSignInByEmail">
                Sign in with Email
              </v-btn>
              <div class="text-second_text">
                Let’s <span class="text-primary">do it!</span>
              </div>
            </div>
          </v-card>
        </v-container>
      </div>
      <v-btn class="elevation-0" @click="isOpen = false" style="position: absolute; right: 1rem; top: 3rem" icon>
        <v-icon size="2rem">$close</v-icon>
      </v-btn>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { defineComponent, ref, watch, inject } from 'vue'
import router from '@/router'
import { oidcService } from '@/auth/OidcService'
import type { useAuth } from '@/composables/useAuth'

export default defineComponent({
  name: 'SignInDialog',
  props: {
    tryOpen: {
      type: Boolean,
      default: false,
    },
    nextPage: {
      type: String,
      default: null,
    },
  },
  emits: ['update:tryOpen'],
  setup(props, { emit }) {
    const isOpen = ref(false)

    const auth = inject<ReturnType<typeof useAuth>>('auth')

    watch(() => props.tryOpen, newVal => {
      isOpen.value = newVal
    })

    watch(isOpen, val => {
      emit('update:tryOpen', val)
    })

    const handleSignInByEmail = async () => {
      localStorage.setItem('pre-auth', props.nextPage ?? router.currentRoute.value.fullPath)
      await auth?.checkAuth()
      await oidcService.signInRedirect()
    }

    return {
      isOpen,
      handleSignInByEmail,
    }
  },
})
</script>

<style lang="scss">
@use '@/styles/settings';

.sign-in-dialog-form {
  display: grid;
}

.sign-in-dialog-card {
  display: grid;
  grid-template-columns: auto;
  grid-template-rows: auto auto auto auto;
  gap: 1rem;
  justify-items: center;
  align-items: center;
  text-align: center;
}

.sign-in-dialog-grid {
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: 50% auto;
  grid-template-rows: auto;
  justify-self: center;
}

@include settings.max-width {
  .sign-in-dialog-grid {
    grid-template-columns: 0% auto;
  }
}
</style>
