/**
 * main.ts
 *
 * Bootstraps Vuetify and other plugins then mounts the App`
 */

// Plugins
import '@/index.css'
import { registerPlugins } from '@/plugins'
import { useAuth } from '@/composables/useAuth'
import 'maplibre-gl/dist/maplibre-gl.css'

// Components
import App from './App.vue'

// Composables
import { createApp } from 'vue'

const app = createApp(App)
app.provide('auth', useAuth())

registerPlugins(app)

app.mount('#app')
