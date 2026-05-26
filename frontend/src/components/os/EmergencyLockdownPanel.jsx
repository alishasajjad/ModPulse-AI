import { useCallback, useEffect, useState } from 'react'
import { Shield, Loader2 } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { osApi } from '@/services/api/osApi'
import { subscribeSocket } from '@/services/socketService'
import { useToast } from '@/context/ToastContext'
import { getApiErrorMessage } from '@/services/axiosClient'
import { useSoundAlerts } from '@/hooks/useSoundAlerts'

export function EmergencyLockdownPanel({ subreddit = 'r/gaming' }) {
  const { addToast } = useToast()
  const { playAlert } = useSoundAlerts()
  const [state, setState] = useState(null)
  const [loading, setLoading] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const res = await osApi.getLockdown(subreddit)
      setState(res?.data)
    } catch {
      setState(null)
    }
  }, [subreddit])

  useEffect(() => {
    refresh()
    return subscribeSocket('lockdown:updated', (p) => {
      if (!p.subreddit || p.subreddit === subreddit || p.subreddit === 'all') {
        setState(p)
        if (p.active) playAlert('critical')
      }
    })
  }, [refresh, subreddit, playAlert])

  const activate = async () => {
    setLoading(true)
    try {
      const res = await osApi.activateLockdown({
        subreddit,
        freezePosting: true,
        slowMode: true,
        subredditLocked: true,
        massMuteActive: true,
      })
      setState(res?.data)
      addToast({ type: 'warning', title: 'Lockdown active', message: res?.data?.message || subreddit, duration: 6000 })
      await refresh()
    } catch (e) {
      addToast({ type: 'error', title: 'Lockdown failed', message: getApiErrorMessage(e) })
    } finally {
      setLoading(false)
    }
  }

  const clear = async () => {
    setLoading(true)
    try {
      await osApi.clearLockdown({ subreddit })
      addToast({ type: 'success', title: 'Lockdown cleared' })
      await refresh()
    } catch (e) {
      addToast({ type: 'error', title: 'Clear failed', message: getApiErrorMessage(e) })
    } finally {
      setLoading(false)
    }
  }

  return (
    <GlassCard className={state?.active ? 'border-danger/40 ring-2 ring-danger/30' : ''}>
      <SectionHeader
        title="Emergency Lockdown"
        subtitle="One-click freeze, slow mode & mass mute"
        badge={<Shield className="h-4 w-4 text-danger" />}
      />
      {state?.active && (
        <StatusBadge variant="danger" dot className="mt-2">
          LOCKDOWN ACTIVE — {state.message || subreddit}
        </StatusBadge>
      )}
      <ul className="mt-3 space-y-1 text-xs text-pulse-silver">
        <li>Freeze posting: {state?.freezePosting ? 'ON' : 'OFF'}</li>
        <li>Slow mode: {state?.slowMode ? 'ON' : 'OFF'}</li>
        <li>Subreddit locked: {state?.subredditLocked ? 'ON' : 'OFF'}</li>
        <li>Mass mute: {state?.massMuteActive ? 'ON' : 'OFF'}</li>
      </ul>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          disabled={loading}
          onClick={activate}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-danger bg-danger/20 py-2 text-sm font-bold text-danger"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Shield className="h-4 w-4" />}
          Activate Lockdown
        </button>
        <button
          type="button"
          disabled={loading || !state?.active}
          onClick={clear}
          className="rounded-xl border border-pulse-border px-4 py-2 text-sm disabled:opacity-50"
        >
          Clear
        </button>
      </div>
    </GlassCard>
  )
}
