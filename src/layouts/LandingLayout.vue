<template>
    <v-app>
        <div class="landing-field">
            <div class="landing-top">
                <div>

                    <SignInButton style="float: right; margin: 2rem;">
                        <v-list-item title="Some help" link />
                    </SignInButton>

                </div>
            </div>
            <v-main class="landing-bottom">
                <router-view />
            </v-main>
        </div>

    </v-app>
</template>

<script lang="ts">
import { defineComponent, } from 'vue';

export default defineComponent({
    name: 'LandingLayout',
    }
);
</script>

<style>
.landing-field {
    display: grid;
    grid-template-rows: [top] auto [bottom] 1fr;
}

.landing-top {
    display: grid;
    -webkit-background-size: cover;
    -moz-background-size: cover;
    -o-background-size: cover;
    background-size: cover;
    height: 12rem;
    grid-row: top;
}

.landing-bottom {
    grid-row: bottom;
}
</style>
