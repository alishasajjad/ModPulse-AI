import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import axios from 'axios'
import { authApi } from '@/services/api/authApi'
import {
  clearAuth,
  getAccessToken,
  getRefreshToken,
  getDemoModeFlag,
  getStoredUser,
  setDemoModeFlag,
  setTokens,
} from '@/services/authStorage'
import { connectSocket, disconnectSocket } from '@/services/socketService'
import {
  debugRole,
  hasMinRole as checkMinRole,
  hydrateUser,
  resolveEffectiveRole,
} from '@/utils/roles'

const AuthContext = createContext(null)
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'
let demoModeCache = { value: null, at: 0 }

async function fetchDemoModeFromHealth() {
  if (demoModeCache.value !== null && Date.now() - demoModeCache.at < 60_000) {
    return demoModeCache.value
  }
  try {
    const { data } = await axios.get(`${API_BASE}/health`, { timeout: 4000 })
    demoModeCache = { value: Boolean(data?.demoMode), at: Date.now() }
    return demoModeCache.value
  } catch {
    return demoModeCache.value ?? false
  }
}

function applySession(tokens, demoMode) {
  const user = hydrateUser(tokens.user, {
    accessToken: tokens.accessToken,
    demoMode,
    authDisabled: import.meta.env.VITE_AUTH_DISABLED === 'true',
  })
  setTokens({ ...tokens, user, demoMode })
  if (tokens.accessToken) connectSocket(tokens.accessToken)
  debugRole('session_applied', { email: user?.email, role: user?.role, demoMode })
  return user
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser())
  const [loading, setLoading] = useState(true)
  const [demoMode, setDemoMode] = useState(getDemoModeFlag())

  const rbacOptions = useMemo(
    () => ({
      demoMode,
      authDisabled: import.meta.env.VITE_AUTH_DISABLED === 'true',
    }),
    [demoMode],
  )

  const bootstrap = useCallback(async () => {
    const token = getAccessToken()
    let healthDemo = false
    try {
      healthDemo = await fetchDemoModeFromHealth()
      if (healthDemo) setDemoModeFlag(true)
      setDemoMode(healthDemo || getDemoModeFlag())
    } catch {
      setDemoMode(getDemoModeFlag())
    }

    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }

    try {
      const res = await authApi.me()
      const profile = res?.data ?? res
      const hydrated = applySession({ user: profile, accessToken: token }, healthDemo || getDemoModeFlag())
      setUser(hydrated)
      debugRole('bootstrap_me', { role: hydrated?.role })
    } catch (err) {
      debugRole('bootstrap_failed', { message: err.message })
      const stored = getStoredUser()
      if (stored && token) {
        setUser(hydrateUser(stored, { accessToken: token, demoMode: healthDemo || getDemoModeFlag() }))
        connectSocket(token)
        debugRole('bootstrap_fallback_stored', { role: stored.role })
      } else {
        clearAuth()
        setUser(null)
        disconnectSocket()
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    bootstrap()
  }, [bootstrap])

  useEffect(() => {
    const onRefresh = (event) => {
      const { user: refreshedUser, accessToken, demoMode: dm } = event.detail || {}
      if (!refreshedUser && !accessToken) return
      const hydrated = applySession(
        {
          user: refreshedUser || user,
          accessToken: accessToken || getAccessToken(),
          refreshToken: getRefreshToken(),
        },
        dm ?? demoMode,
      )
      setUser(hydrated)
      debugRole('token_refresh_event', { role: hydrated?.role })
    }
    window.addEventListener('modpulse:auth-refresh', onRefresh)
    return () => window.removeEventListener('modpulse:auth-refresh', onRefresh)
  }, [user, demoMode])

  const login = useCallback(async (email, password) => {
    const res = await authApi.login({ email, password })
    const healthDemo = await fetchDemoModeFromHealth()
    const hydrated = applySession(res.data, healthDemo)
    setDemoMode(healthDemo)
    setUser(hydrated)
    debugRole('login', { email, role: hydrated?.role })
    return res
  }, [])

  const signup = useCallback(async (payload) => {
    const res = await authApi.signup(payload)
    const healthDemo = await fetchDemoModeFromHealth()
    const hydrated = applySession(res.data, healthDemo)
    setDemoMode(healthDemo)
    setUser(hydrated)
    debugRole('signup', { role: hydrated?.role })
    return res
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout(getRefreshToken())
    } catch {
      /* ignore */
    }
    clearAuth()
    setUser(null)
    setDemoMode(false)
    disconnectSocket()
  }, [])

  const effectiveRole = useMemo(
    () => resolveEffectiveRole(user, { ...rbacOptions, accessToken: getAccessToken() }),
    [user, rbacOptions],
  )

  const hasRole = useCallback(
    (minRole) => {
      if (!user) return false
      return checkMinRole(effectiveRole, minRole, rbacOptions)
    },
    [user, effectiveRole, rbacOptions],
  )

  const value = useMemo(
    () => ({
      user: user ? { ...user, role: effectiveRole } : null,
      effectiveRole,
      loading,
      demoMode,
      isAuthenticated: Boolean(user && getAccessToken()),
      login,
      signup,
      logout,
      hasRole,
      setUser,
      refreshProfile: bootstrap,
      rbacOptions,
    }),
    [user, effectiveRole, loading, demoMode, login, signup, logout, hasRole, bootstrap, rbacOptions],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
