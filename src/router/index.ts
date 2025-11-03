/**
 * router/index.ts
 *
 * Automatic routes for `./src/pages/*.vue`
 */

// Composables
import { createRouter, createWebHistory } from 'vue-router/auto'
import { setupLayouts } from 'virtual:generated-layouts'
import HomePage from '@/pages/HomePage.vue'
import GuidesPage from '@/pages/GuidesPage.vue'
import GuidePage from '@/pages/GuidePage.vue'
import ProfilePage from '@/pages/ProfilePage.vue'
import ReservationRequestPage from '@/pages/ReservationRequestPage.vue'
import TreksPage from '@/pages/TreksPage.vue'
import TrekPage from '@/pages/TrekPage.vue'
import BlogPage from '@/pages/BlogPage.vue'
import BlogsPage from '@/pages/BlogsPage.vue'
import MyBlogPage from '@/pages/MyBlogPage.vue'
import GuideBlogPage from '@/pages/GuideBlogPage.vue'
import MyFavouritesPage from '@/pages/MyFavouritesPage.vue'
import MyTreksPage from '@/pages/MyTreksPage.vue'
import MyCalendarPage from '@/pages/MyCalendarPage.vue'
import MapsPage from '@/pages/MapsPage.vue'
import MapRawRoutesPage from '@/pages/MapRawRoutesPage.vue'
import MapLocationsPage from '@/pages/MapLocationsPage.vue'
import { oidcService } from '@/auth/OidcService'

const PopupCallback = {
  template: '<div>Popup callback...</div>',
  mounted() {
    async function signinPopupCallback() {
      try {
        await oidcService.signinPopupCallback()
      } catch (error) {
        console.error('Popup callback error:', error)
      }
      window.close()
    }

    signinPopupCallback()
  }
}

const RedirectCallback = {
  template: '<div></div>',
  mounted() {
    async function signinRedirectCallback() {
      try {
        let user = await oidcService.signinRedirectCallback()

        if (user) {
          const path = localStorage.getItem("pre-auth")
          if (path?.startsWith('/')) {
            router.push({ path })
          } else {
            router.push({ name: '/HomePage' })
          }
        }

      } catch (error) {
        console.error('Redirect callback error:', error)
      }
    }

    signinRedirectCallback()
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: setupLayouts([
    {
      path: '',
      name: '/HomePage',
      component: HomePage,
      meta: { layout: 'RegularLayout' },
    }, {
      path: '/popup-callback',
      name: 'PopupCallback',
      component: PopupCallback,
      meta: { layout: 'RegularLayout' },
    }, {
      path: '/redirect-callback',
      name: '/RedirectCallback',
      component: RedirectCallback,
      meta: { layout: 'RegularLayout' },
    }, {
      path: '/guides',
      name: '/GuidesPage',
      component: GuidesPage,
      meta: { layout: 'RegularLayout' },
    }, {
      path: '/guides/:id',
      name: '/GuidePage',
      component: GuidePage,
      meta: { layout: 'RegularLayout' },
    }, {
      path: '/reservation-request',
      name: '/ReservationRequestPage',
      component: ReservationRequestPage,
      meta: { layout: 'RegularLayout' },
    }, {
      path: '/treks',
      name: '/TreksPage',
      component: TreksPage,
      meta: { layout: 'RegularLayout' },
    }, {
      path: '/treks/:id',
      name: '/TrekPage',
      component: TrekPage,
      meta: { layout: 'RegularLayout' },
    }, {
      path: '/profile',
      name: '/ProfilePage',
      component: ProfilePage,
      meta: { layout: 'RegularLayout' },
    }, {
      path: '/blog',
      name: '/BlogsPage',
      component: BlogsPage,
      meta: { layout: 'RegularLayout' },
    },{
      path: '/blog/:id',
      name: '/BlogPage',
      component: BlogPage,
      meta: { layout: 'RegularLayout' },
    }, {
      path: '/my-blog',
      name: '/MyBlogPage',
      component: MyBlogPage,
      meta: { layout: 'RegularLayout' },
    }, {
      path: '/guides/:id/blog',
      name: '/GuideBlogPage',
      component: GuideBlogPage,
      meta: { layout: 'RegularLayout' },
    }, {
      path: '/my-favourites',
      name: '/MyFavoutitesPage',
      component: MyFavouritesPage,
      meta: { layout: 'RegularLayout' },
    }, {
      path: '/my-treks',
      name: '/MyTreksPage',
      component: MyTreksPage,
      meta: { layout: 'RegularLayout' },
    }, {
      path: '/my-calendar',
      name: '/MyCalendarPage',
      component: MyCalendarPage,
      meta: { layout: 'RegularLayout' },
    }, {
      path: '/dashboard/raw-routes',
      name: '/MapRawRoutesPage',
      component: MapRawRoutesPage,
      meta: { layout: 'RegularLayout' },
    }, {
      path: '/dashboard/locations',
      name: '/MapLocationsPage',
      component: MapLocationsPage,
      meta: { layout: 'RegularLayout' },
    },

  ]),
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  },
})

// Workaround for https://github.com/vitejs/vite/issues/11804
router.onError((err, to) => {
  if (err?.message?.includes?.('Failed to fetch dynamically imported module')) {
    if (!localStorage.getItem('vuetify:dynamic-reload')) {
      console.log('Reloading page to fix dynamic import error')
      localStorage.setItem('vuetify:dynamic-reload', 'true')
      location.assign(to.fullPath)
    } else {
      console.error('Dynamic import error, reloading page did not fix it', err)
    }
  } else {
    console.error(err)
  }
})

router.isReady().then(() => {
  localStorage.removeItem('vuetify:dynamic-reload')
})

export default router
