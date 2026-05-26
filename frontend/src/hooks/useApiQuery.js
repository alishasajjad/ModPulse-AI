import { useCallback, useEffect, useRef, useState } from 'react'

export function useApiQuery(fetcher, { enabled = true, deps = [], pollInterval } = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState(null)
  const mounted = useRef(true)

  const refetch = useCallback(async () => {
    if (!enabled) return
    setLoading(true)
    setError(null)
    try {
      const result = await fetcher()
      if (mounted.current) setData(result)
      return result
    } catch (err) {
      if (mounted.current) {
        setError(err?.response?.data?.message || err.message || 'Request failed')
      }
      throw err
    } finally {
      if (mounted.current) setLoading(false)
    }
  }, [enabled, fetcher])

  useEffect(() => {
    mounted.current = true
    if (enabled) refetch().catch(() => {})
    return () => {
      mounted.current = false
    }
  }, [enabled, refetch, ...deps])

  useEffect(() => {
    if (!pollInterval || !enabled) return undefined
    const id = setInterval(() => refetch().catch(() => {}), pollInterval)
    return () => clearInterval(id)
  }, [pollInterval, enabled, refetch])

  return { data, loading, error, refetch, setData }
}
