import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'modpulse-sound-alerts'

export function useSoundAlerts() {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) !== 'false'
    } catch {
      return true
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(enabled))
    } catch {
      /* ignore */
    }
  }, [enabled])

  const playAlert = useCallback(
    (severity = 'high') => {
      if (!enabled || typeof window === 'undefined') return
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)()
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.frequency.value = severity === 'critical' ? 880 : 660
        gain.gain.value = 0.08
        osc.start()
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4)
        osc.stop(ctx.currentTime + 0.4)
      } catch {
        /* Web Audio unavailable */
      }
    },
    [enabled],
  )

  return { enabled, setEnabled, playAlert }
}
