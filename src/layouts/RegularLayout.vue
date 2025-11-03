<template>
    <v-app>
        <v-app-bar color="transparent" flat class="d-flex align-center text-text_color">
            <v-container fluid style="max-width: 72rem;">
                <v-row align="center" justify="space-between">
                    <v-col cols="auto">
                        <v-btn variant="text" class="pa-0" style="width: 80px; height: 80px;"
                            @click="handleClickToHome">
                            <v-icon size="48">$logo</v-icon>
                        </v-btn>
                    </v-col>

                    <v-col cols="auto">
                        <v-row align="center" gap="25">
                            <v-btn class="text-none mobile-hide" @click="handleClickToHome">
                                Main
                            </v-btn>
                            <v-btn class="text-none mobile-hide" :to="{ name: '/TreksPage' }">
                                Treks
                            </v-btn>
                            <v-btn class="text-none mobile-hide" :to="{ name: '/GuidesPage' }">
                                Guides
                            </v-btn>
                            <v-btn class="text-none mobile-hide">
                                Map
                            </v-btn>
                            <v-btn class="text-none mobile-hide" :to="{ name: '/BlogsPage' }">
                                Blog
                            </v-btn>
                            <v-btn class="text-none mobile-hide">
                                FAQ
                            </v-btn>
                            <v-divider vertical color="border_color" :thickness="1"
                                class="border-opacity-50 mt-3 mb-3 mobile-hide" />

                            <SignInButton class="border-thin ml-5 mr-5">
                                <v-list-item v-if="isAuthenticated" title="Profile" to='/profile' />
                                <v-list-item v-if="isGuide" title="My blog" to='/my-blog' />
                                <v-list-item v-if="isGuide" title="Treks" to='/my-treks' />
                                <v-list-item v-if="isGuide" title="Calendar" to='/my-calendar' />
                                <v-list-item v-if="isHiker" title="Favourites" to='/my-favourites' />
                                <v-divider v-if="isAuthenticated" class="my-2" />
                            </SignInButton>
                        </v-row>
                    </v-col>

                </v-row>
            </v-container>
        </v-app-bar>
        <v-main
            style="margin-top: 2rem; margin-bottom: 2rem; min-height: 65rem; max-width: 80rem; width: 100%;  place-self: center; ">
            <router-view />
        </v-main>
        <v-footer flat class="d-flex align-center text-text_color footer-main" color="tertiary" style=" height: auto;">

            <v-container fluid style="max-width: 80rem; margin-top: 2rem; margin-bottom: 2rem; ">
                <div style="display: grid; gap: 2rem;">

                    <div class="footer-rights">

                        <div style="display: grid; gap: 1rem;">

                            <v-btn variant="text" class="pa-0" style="width: 80px; height: 80px;   "
                                @click="handleClickToHome">
                                <v-icon size="48">$logo</v-icon>
                            </v-btn>

                            <div class="footer-links-mini">

                                <h3>About</h3>

                                <v-btn class="text-none mt-1"
                                    style="font-weight: 600; padding: 0!important;  justify-content: start;"
                                    variant="text" @click="handleClickToHome">
                                    How it works
                                </v-btn>

                                <v-btn class="text-none"
                                    style="font-weight: 600; padding: 0!important;  justify-content: start;"
                                    variant="text" @click="handleClickToHome">
                                    For trekkers
                                </v-btn>

                                <v-btn class="text-none"
                                    style="font-weight: 600; padding: 0!important;  justify-content: start;"
                                    variant="text" @click="handleClickToHome">
                                    For guides
                                </v-btn>
                            </div>

                            <span style="width: 18rem;">Our vision is to provide convenience and help increase your
                                sales
                                business.</span>
                            <v-col cols="auto">
                                <v-btn class="elevation-12" icon="$facebook" size="x-small"></v-btn>
                                <v-btn class="ml-5 elevation-12" icon="$twitter" size="x-small"></v-btn>
                                <v-btn class="ml-5 elevation-12" icon="$instagram" size="x-small"></v-btn>
                            </v-col>

                        </div>

                        <div class="footer-links">

                            <h3>About</h3>

                            <v-btn class="text-none mt-1"
                                style="font-weight: 600; padding: 0!important;  justify-content: start;" variant="text"
                                @click="handleClickToHome">
                                How it works
                            </v-btn>

                            <v-btn class="text-none"
                                style="font-weight: 600; padding: 0!important;  justify-content: start;" variant="text"
                                @click="handleClickToHome">
                                For trekkers
                            </v-btn>

                            <v-btn class="text-none"
                                style="font-weight: 600; padding: 0!important;  justify-content: start;" variant="text"
                                @click="handleClickToHome">
                                For guides
                            </v-btn>

                        </div>

                        <div class="footer-links">

                            <h3>Socials</h3>

                            <v-btn class="text-none mt-1"
                                style="font-weight: 600; padding: 0!important;  justify-content: start;" variant="text"
                                @click="handleClickToHome">
                                Discord
                            </v-btn>

                            <v-btn class="text-none"
                                style="font-weight: 600; padding: 0!important;  justify-content: start;" variant="text"
                                @click="handleClickToHome">
                                Instagram
                            </v-btn>

                            <v-btn class="text-none"
                                style="font-weight: 600; padding: 0!important;  justify-content: start;" variant="text"
                                @click="handleClickToHome">
                                Twitter
                            </v-btn>

                            <v-btn class="text-none"
                                style="font-weight: 600; padding: 0!important;  justify-content: start;" variant="text"
                                @click="handleClickToHome">
                                Facebook
                            </v-btn>

                        </div>
                    </div>

                    <v-divider></v-divider>

                    <div class="footer-rights">
                        <span style="align-self: anchor-center;">©2025 GuideHub. All rights reserved</span>

                        <v-btn class="text-none"
                            style="font-weight: 600; padding: 0!important; align-self: anchor-center;" variant="text"
                            @click="handleClickToHome">
                            Privacy & Policy
                        </v-btn>

                        <v-btn class="text-none"
                            style="font-weight: 600; padding: 0!important; align-self: anchor-center;" variant="text"
                            @click="handleClickToHome">
                            Terms & Condition
                        </v-btn>
                    </div>
                </div>
            </v-container>

        </v-footer>
    </v-app>
</template>


<script lang="ts">
import { defineComponent, inject, computed } from 'vue'
import router from '@/router'
import { useAuth } from '@/composables/useAuth'

export default defineComponent({
    name: 'RegularLayout',
    setup() {
        const { isAuthenticated, checkAuth, isGuide, isHiker } = useAuth()

        return {
           isAuthenticated, isGuide, isHiker,
           handleClickToHome: () => router.push({ name: "/HomePage" }),
        }
    }
})
</script>

<style lang="scss">
@use '@/styles/settings';

.footer-rights {
    display: grid;
    grid-template-rows: auto;
    grid-template-columns: auto 15rem 15rem;
}

.footer-links {
    display: grid;
    grid-template-rows: auto 1fr 1fr 1fr 1fr;
}

.footer-main {
    max-height: 27rem;
}

.footer-links-mini {
    display: none;
}

@include settings.mobile {

    .footer-rights {
        display: grid;
        grid-template-rows: auto auto auto;
        grid-template-columns: auto;
        place-items: start;
    }

    .footer-links-mini {
        display: grid;
        grid-template-rows: auto 1fr 1fr 1fr;
    }

    .footer-links {
        display: none;
    }

    .mobile-hide {
        display: none;
    }

    .footer-main {
        max-height: 40rem;
    }

}
</style>
