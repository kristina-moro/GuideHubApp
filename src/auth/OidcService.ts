// OidcService.ts
import { UserManager, User } from 'oidc-client-ts'
import { oidcSettings } from './OidcConfig'

class OidcService {
  public userManager: UserManager
  private accessCache: { token: string; expSec: number } | null = null
  private refreshInFlight: Promise<string | null> | null = null

  constructor() {
    this.userManager = new UserManager(oidcSettings)

    // Подгрузили пользователя -> обновим кэш
    this.userManager.events.addUserLoaded((user) => {
      if (user?.access_token && user.expires_at) {
        this.accessCache = { token: user.access_token, expSec: user.expires_at }
      }
    })

    // Токен истёк -> попробуем тихий рефреш
    this.userManager.events.addAccessTokenExpired(async () => {
      try {
        const u = await this.userManager.signinSilent()
        if (u?.access_token && u.expires_at) {
          this.accessCache = { token: u.access_token, expSec: u.expires_at }
        } else {
          this.accessCache = null
        }
      } catch {
        // не удалось — очистим кэш; дальше перехватит ваш axios 401-обработчик
        this.accessCache = null
      }
    })
  }

  public getUserManager() {
    return this.userManager
  }

  public clearStaleState() {
    return this.userManager.clearStaleState()
  }

  public async signInRedirect() {
    return this.userManager.signinRedirect()
  }

  public async signinRedirectCallback() {
    const user = await this.userManager.signinCallback()
    // обновим кэш на всякий случай
    if (user?.access_token && user.expires_at) {
      this.accessCache = { token: user.access_token, expSec: user.expires_at }
    }
    return user
  }

  public async signOutRedirect() {
    return this.userManager.signoutRedirect()
  }

  public async signinSilentCallback() {
    return this.userManager.signinSilentCallback()
  }

  public async signinSilent() {
    return this.userManager.signinSilent()
  }

  public async signoutSilent() {
    const res = await this.userManager.signoutSilent()
    this.accessCache = null
    return res
  }

  public async signOutCallback() {
    await this.userManager.signoutRedirectCallback()
    this.accessCache = null
  }

  public async signoutPopup() {
    await this.userManager.signoutPopup()
    this.accessCache = null
  }

  public async signinPopup() {
    const user = await this.userManager.signinPopup()
    if (user?.access_token && user.expires_at) {
      this.accessCache = { token: user.access_token, expSec: user.expires_at }
    }
    return user
  }

  public async signinPopupCallback() {
    await this.userManager.signinPopupCallback()
  }

  public async getUser() {
    const user: User | null = await this.userManager.getUser()
    return user
  }

  public async isAuthenticated() {
    const user = await this.getUser()
    // Считаем авторизованным, если есть непросроченный access_token
    return !!(user && user.access_token && !user.expired)
  }

  // ====== FIX: id_token лучше возвращать как string | null, без '' ======
  public async getIdToken(): Promise<string | null> {
    const user = await this.getUser()
    return user?.id_token ?? null
  }

  // ====== NEW: основной метод — получить валидный ACCESS TOKEN или null ======
  public async getAccessToken(minValidityMs = 10_000): Promise<string | null> {
    // 1) Память
    if (this.accessCache && !this.isExpiringSoon(this.accessCache.expSec, minValidityMs)) {
      return this.accessCache.token
    }

    // 2) UserManager
    const user = await this.userManager.getUser()
    if (user?.access_token && user.expires_at && !this.isExpiringSoon(user.expires_at, minValidityMs)) {
      this.accessCache = { token: user.access_token, expSec: user.expires_at }
      return user.access_token
    }

    // 3) Тихий рефреш
    return this.refreshSilently(minValidityMs)
  }

  // ====== NEW: удобный helper для Axios — собрать Authorization хедер ======
  public async getAuthHeader(): Promise<Record<string, string> | null> {
    const token = await this.getAccessToken()
    return token ? { Authorization: `Bearer ${token}` } : null
  }

  // ====== NEW: централизованный логаут с очисткой кэша ======
  public async logoutAll(): Promise<void> {
    try { await this.userManager.signoutSilent() } catch {}
    try { await this.userManager.removeUser() } catch {}
    try { await this.userManager.clearStaleState() } catch {}
    this.accessCache = null
  }

  // ====== internal ======
  private async refreshSilently(minValidityMs: number): Promise<string | null> {
    if (this.refreshInFlight) return this.refreshInFlight

    this.refreshInFlight = this.userManager
      .signinSilent()
      .then((u) => {
        if (u?.access_token && u.expires_at) {
          this.accessCache = { token: u.access_token, expSec: u.expires_at }
          return this.isExpiringSoon(u.expires_at, minValidityMs) ? null : u.access_token
        }
        this.accessCache = null
        return null
      })
      .catch(() => {
        this.accessCache = null
        return null
      })
      .finally(() => {
        this.refreshInFlight = null
      })

    return this.refreshInFlight
  }

  private isExpiringSoon(expSec: number, skewMs = 10_000): boolean {
    return expSec * 1000 - Date.now() <= skewMs
  }
}

export const oidcService = new OidcService()
export default oidcService
