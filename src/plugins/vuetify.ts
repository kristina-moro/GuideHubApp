/**
 * plugins/vuetify.ts
 *
 * Framework documentation: https://vuetifyjs.com`
 */

// Styles
import { ref } from 'vue'
import 'vuetify/styles'
import '@/styles/style.scss'

const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
const isDark = ref(prefersDark)

// Composables
import { createVuetify } from 'vuetify'
import DayJsAdapter from '@date-io/dayjs'
import colors from 'vuetify/util/colors'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'
import { mdiMagnify, mdiMenuDown, mdiAccountOutline, mdiClose, mdiFacebook, mdiTwitter, mdiInstagram  } from '@mdi/js'
import star from '@/components/svgs/star.vue'
import heart from '@/components/svgs/heart.vue'
import dollar from '@/components/svgs/dollar.vue'
import logo from '@/components/svgs/logo.vue'
import world from '@/components/svgs/world.vue'

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  isDark.value = e.matches;
})

class GuidHubDayjsAdapter extends DayJsAdapter {
  createDateRange(start: any, end?: any) {
    const arr = [];
    let curr = this.toJsDate(start);
    const stop = end ? this.toJsDate(end) : curr;
    while (curr <= stop) {
      arr.push(this.date(curr));
      curr = new Date(curr.getTime() + 864e5);
    }
    return arr;
  }
}

// https://vuetifyjs.com/en/introduction/why-vuetify/#feature-guides
export default createVuetify({
  icons: {
    defaultSet: 'mdi',
    aliases: {
      ...aliases,
      star: star,
      heart: heart,
      magnify: mdiMagnify,
      menuDown: mdiMenuDown,
      accountOutline: mdiAccountOutline,
      close : mdiClose,
      dollar: dollar,
      logo: logo,
      facebook: mdiFacebook,
      twitter: mdiTwitter,
      instagram: mdiInstagram,
      world: world,
    },
    sets: {
      mdi,
    },
  },
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          primary: "#D13660",
          secondary: "#FFCC02",
          'surface-variant': '#282828',
          'on-surface': '#545F71',

          frame_text: colors.grey.darken3,
          reserve_button: "#FF295F",
          tertiary: colors.grey.lighten5,
          text_color: "#282828",
          small_text_color: "#545F71",
          green_chip: "#008000",
          border_color: "#486284",
          second_text: "#9BA5B7",
        },
      },
      dark: {
        colors: {
          primary: "#D13660",
          secondary: "#FFCC02",

          frame_text: colors.grey.lighten3,
          reserve_button: "#FF295F",
          tertiary: colors.grey.darken4,
          text_color: "#D7D7D7",
          small_text_color: "#9BA5B7",
          second_text: "#9BA5B7",
        },
      },
    }
  },
  date: {
    adapter: GuidHubDayjsAdapter,
  },
  components: {

  },
})

