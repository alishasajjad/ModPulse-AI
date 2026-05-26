import { hydrateUser } from '@/utils/roles'

const ACCESS_KEY = 'modpulse_access_token'
const REFRESH_KEY = 'modpulse_refresh_token'
const USER_KEY = 'modpulse_user'
const DEMO_MODE_KEY = 'modpulse_demo_mode'

export function getAccessToken() {
  return localStorage.getItem(ACCESS_KEY)
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_KEY)
}

export function getDemoModeFlag() {
  return localStorage.getItem(DEMO_MODE_KEY) === 'true'
}

export function setDemoModeFlag(enabled) {
  if (enabled) localStorage.setItem(DEMO_MODE_KEY, 'true')
  else localStorage.removeItem(DEMO_MODE_KEY)
}

export function setTokens({ accessToken, refreshToken, user, demoMode }) {
  if (accessToken) localStorage.setItem(ACCESS_KEY, accessToken)
  if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken)
  if (demoMode !== undefined) setDemoModeFlag(Boolean(demoMode))
  if (user) {
    const hydrated = hydrateUser(user, {
      accessToken: accessToken || getAccessToken(),
      demoMode: demoMode ?? getDemoModeFlag(),
      authDisabled: import.meta.env.VITE_AUTH_DISABLED === 'true',
    })
    localStorage.setItem(USER_KEY, JSON.stringify(hydrated))
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    if (!raw) return null
    return hydrateUser(JSON.parse(raw), {
      accessToken: getAccessToken(),
      demoMode: getDemoModeFlag(),
      authDisabled: import.meta.env.VITE_AUTH_DISABLED === 'true',
    })
  } catch {
    return null
  }
}

export function clearAuth() {
  localStorage.removeItem(ACCESS_KEY)
  localStorage.removeItem(REFRESH_KEY)
  localStorage.removeItem(USER_KEY)
  localStorage.removeItem(DEMO_MODE_KEY)
}
