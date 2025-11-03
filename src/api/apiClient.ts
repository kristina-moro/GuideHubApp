import axios, { AxiosHeaders } from 'axios'
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig, AxiosRequestHeaders } from 'axios'
import { oidcService } from '../auth/OidcService'

const baseURL = import.meta.env.VITE_API_URL

type AnyHeaders = AxiosRequestConfig['headers'];


// JSON API client (10s timeout)
export const apiClient: AxiosInstance = axios.create({
  baseURL: baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})
applyAuthInterceptors(apiClient)

// Upload client for photos (10s timeout)
export const uploadClient: AxiosInstance = axios.create({
  baseURL: baseURL,
  headers: { 'Content-Type': 'multipart/form-data' },
  timeout: 60_000,
})
applyAuthInterceptors(uploadClient)


/*  ******************************************************* */

export function toAxiosHeaders(h?: AxiosRequestConfig['headers']): AxiosHeaders {
  return h instanceof AxiosHeaders ? h : AxiosHeaders.from((h ?? {}) as any);
}

function ensureAxiosHeaders(h?: AxiosRequestConfig['headers']): AxiosHeaders {
  return h instanceof AxiosHeaders ? h : AxiosHeaders.from((h ?? {}) as any);
}

function applyAuthInterceptors(client: AxiosInstance) {
  client.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
      config.headers = ensureAxiosHeaders(config.headers)
      const headers = config.headers as AxiosHeaders

      let token: string | null =
        (await oidcService.getAccessToken?.()) ??
        (await oidcService.getIdToken?.()) ??
        null;

      if (!isJwtValid(token)) token = null;

      if (token !== null) {
        headers.set('Authorization', `Bearer ${token}`);
      } else {
        headers.delete('authorization');
        delete (client.defaults.headers as any).common?.Authorization;
        delete (client.defaults.headers as any).common?.authorization;
      }

      return config
    },
    (error) => Promise.reject(error)
  )

  client.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error) => {
      const originalConfig = error.config as AxiosRequestConfig & { _retry?: boolean }

      if (error.response?.status === 401) {
        if (!originalConfig._retry) {
          originalConfig._retry = true
          try {
            await oidcService.signinSilent()
          } catch (e) {
            try { await oidcService.signoutSilent() } catch {}
            try { oidcService.clearStaleState() } catch {}
            try { delete (axios.defaults.headers as any).common?.Authorization } catch {}
            window.location.reload()
            throw e
          }

          const newToken =
            (await oidcService.getAccessToken?.()) ??
            (await oidcService.getIdToken?.())

          originalConfig.headers = ensureAxiosHeaders(originalConfig.headers)
          const hdrs = originalConfig.headers as AxiosHeaders

          if (newToken) hdrs.set('Authorization', `Bearer ${newToken}`)
          else hdrs.delete('Authorization')

          return client(originalConfig)
        } else {
          try { await oidcService.signoutSilent() } catch {}
          try { oidcService.clearStaleState() } catch {}
          try { delete (axios.defaults.headers as any).common?.Authorization } catch {}
          window.location.reload()
        }
      }
      return Promise.reject(error)
    }
  )
}

function isJwtValid(token?: string|null, skewMs = 10_000): boolean {
  if (!token) return false;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 > Date.now() + skewMs;
  } catch {
    return false;
  }
}

export default apiClient
