import { WebStorageStateStore, type UserManagerSettings } from 'oidc-client-ts'

export const oidcSettings: UserManagerSettings = {
    authority: import.meta.env.VITE_ZITADEL_AUTHORITY,
    client_id: import.meta.env.VITE_ZITADEL_CLIENT_ID,
    scope: 'openid profile email offline_access',
    redirect_uri: `${window.location.origin}/redirect-callback`,
    popup_redirect_uri: `${window.location.origin}/popup-callback`,
    popup_post_logout_redirect_uri: `${window.location.origin}/popup-callback`,
    userStore: new WebStorageStateStore({ store: window.localStorage }),
    loadUserInfo: true,
    response_type:"code",
    automaticSilentRenew: true,
}