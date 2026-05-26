import { getDemoModeFlag } from './authStorage'

export { getApiErrorMessage } from './axiosClient'

export function isDemoOrDevRelaxed() {
  return (
    getDemoModeFlag() ||
    import.meta.env.VITE_DEMO_MODE === 'true' ||
    import.meta.env.VITE_AUTH_DISABLED === 'true' ||
    import.meta.env.DEV
  )
}

/**
 * Runs an API call; on 403/503 in demo/dev returns a simulated success payload instead of throwing.
 */
export async function safeApiCall(fn, { fallback, silent } = {}) {
  try {
    return await fn()
  } catch (error) {
    const status = error?.response?.status
    const canSimulate =
      isDemoOrDevRelaxed() && (status === 403 || status === 503 || status === 502)
    if (canSimulate && fallback) {
      if (!silent && import.meta.env.DEV) {
        console.debug('[ModPulse] API simulated fallback', { status, fallback })
      }
      return typeof fallback === 'function' ? fallback(error) : fallback
    }
    throw error
  }
}
