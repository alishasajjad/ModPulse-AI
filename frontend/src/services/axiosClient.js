import axios from 'axios'
import { getAccessToken, getRefreshToken, setTokens, clearAuth } from './authStorage'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const AUTH_PATHS = ['/api/auth/login', '/api/auth/signup', '/api/auth/refresh', '/api/auth/forgot-password', '/api/auth/reset-password']

function isAuthPath(url = '') {
  return AUTH_PATHS.some((p) => url.includes(p))
}

export const axiosClient = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

axiosClient.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let refreshPromise = null
let redirectingToLogin = false

export function getApiErrorMessage(error) {
  return error?.response?.data?.message || error?.message || 'Request failed'
}

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config
    const status = error.response?.status

    if (status === 401 && config && !config._authRetry && !isAuthPath(config.url)) {
      const refresh = getRefreshToken()
      if (refresh) {
        config._authRetry = true
        try {
          if (!refreshPromise) {
            refreshPromise = axiosClient.post('/api/auth/refresh', { refreshToken: refresh })
          }
          const { data: body } = await refreshPromise
          refreshPromise = null
          const payload = body.data
          setTokens(payload)
          window.dispatchEvent(
            new CustomEvent('modpulse:auth-refresh', {
              detail: {
                user: payload.user,
                accessToken: payload.accessToken,
                refreshToken: payload.refreshToken,
              },
            }),
          )
          config.headers.Authorization = `Bearer ${payload.accessToken}`
          return axiosClient(config)
        } catch {
          refreshPromise = null
          if (!redirectingToLogin && !window.location.pathname.startsWith('/login')) {
            redirectingToLogin = true
            clearAuth()
            window.location.href = '/login'
          }
          return Promise.reject(error)
        }
      }
      if (!isAuthPath(config.url) && !redirectingToLogin) {
        clearAuth()
      }
    }

    if (!config || config.__retryCount >= 1 || error.code === 'ERR_CANCELED') {
      return Promise.reject(error)
    }
    if (status && status < 500) {
      return Promise.reject(error)
    }
    config.__retryCount = (config.__retryCount || 0) + 1
    await new Promise((r) => setTimeout(r, 800))
    return axiosClient(config)
  },
)

export async function apiGet(url, config = {}) {
  const { data } = await axiosClient.get(url, config)
  return data
}

export async function apiPost(url, body, config = {}) {
  const { data } = await axiosClient.post(url, body, config)
  return data
}

export async function apiPatch(url, body, config = {}) {
  const { data } = await axiosClient.patch(url, body, config)
  return data
}

export async function apiDelete(url, config = {}) {
  const { data } = await axiosClient.delete(url, config)
  return data
}

export default axiosClient
