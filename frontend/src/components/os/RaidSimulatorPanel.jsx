import { useCallback, useEffect, useState } from 'react'
import { Play, Square, RotateCcw, Swords, Loader2 } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { osApi } from '@/services/api/osApi'
import { subscribeSocket } from '@/services/socketService'
import { useToast } from '@/context/ToastContext'
import { getApiErrorMessage } from '@/services/axiosClient'
import { useSoundAlerts } from '@/hooks/useSoundAlerts'

export function RaidSimulatorPanel({ subreddit = 'r/gaming' }) {
  const { addToast } = useToast()
  const { playAlert } = useSoundAlerts()
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(false)
  const [live, setLive] = useState(null)

  const refresh = useCallback(async () => {
    try {
      const res = await osApi.getRaidStatus()
      setStatus(res?.data)
    } catch {
      /* keep last */
    }
  }, [])

  useEffect(() => {
    refresh()
    const unsubs = [
      subscribeSocket('raid:started', (p) => {
        setLive(p)
        addToast({ type: 'warning', title: 'Raid simulation started', message: p.subreddit })
      }),
      subscribeSocket('raid:tick', (p) =>
        setLive((prev) => ({
          ...prev,
          ...p,
          status: 'running',
          simulationId: p.simulationId || prev?.simulationId,
        })),
      ),
      subscribeSocket('raid:threat-level', (p) => {
        setLive((prev) => ({ ...prev, threatLevel: p.threatLevel }))
        if (p.threatLevel >= 85) playAlert('critical')
      }),
      subscribeSocket('raid:ended', () => {
        setLive(null)
        setStatus((s) => ({ ...s, active: null }))
        refresh()
      }),
    ]
    return () => unsubs.forEach((u) => u())
  }, [refresh, addToast, playAlert])

  const active = live || status?.active
  const isRunning = active?.status === 'running' || (active?.threatLevel > 0 && !active?.endedAt)

  const start = async () => {
    setLoading(true)
    try {
      const res = await osApi.startRaid({ subreddit })
      const sim = res?.data
      setLive(sim)
      setStatus({ active: sim, history: status?.history })
      addToast({ type: 'success', title: 'Simulation started', message: 'Coordinated raid in progress' })
    } catch (e) {
      addToast({ type: 'error', title: 'Start failed', message: getApiErrorMessage(e) })
    } finally {
      setLoading(false)
    }
  }

  const stop = async () => {
    setLoading(true)
    try {
      await osApi.stopRaid({ simulationId: active?.simulationId })
      addToast({ type: 'info', title: 'Simulation stopped' })
      await refresh()
      setLive(null)
    } catch (e) {
      addToast({ type: 'error', title: 'Stop failed', message: getApiErrorMessage(e) })
    } finally {
      setLoading(false)
    }
  }

  const reset = async () => {
    setLoading(true)
    try {
      await osApi.resetRaid({})
      setLive(null)
      await refresh()
      addToast({ type: 'success', title: 'Simulation reset' })
    } catch (e) {
      addToast({ type: 'error', title: 'Reset failed', message: getApiErrorMessage(e) })
    } finally {
      setLoading(false)
    }
  }

  const threatLevel = active?.threatLevel ?? 0

  return (
    <GlassCard className="border-danger/20">
      <SectionHeader
        title="AI Raid Simulator"
        subtitle="Coordinated spam/toxic attack simulation with live alerts"
        badge={<Swords className="h-4 w-4 text-danger" />}
      />

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-pulse-border bg-pulse-elevated/50 p-3 text-center">
          <p className="text-xs text-pulse-gray">Threat Level</p>
          <p className="text-2xl font-bold text-danger">{threatLevel}%</p>
        </div>
        <div className="rounded-xl border border-pulse-border bg-pulse-elevated/50 p-3 text-center">
          <p className="text-xs text-pulse-gray">Simulated Users</p>
          <p className="text-2xl font-bold text-pulse-white">{active?.simulatedUsers ?? 0}</p>
        </div>
        <div className="rounded-xl border border-pulse-border bg-pulse-elevated/50 p-3 text-center">
          <p className="text-xs text-pulse-gray">Comments/min</p>
          <p className="text-2xl font-bold text-pulse-white">{active?.commentsPerMinute ?? 0}</p>
        </div>
      </div>

      {active?.simulationId && (
        <p className="mt-2 text-xs text-pulse-gray">
          Incident: <span className="font-mono text-pulse-silver">{active.simulationId}</span>
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={loading || isRunning}
          onClick={start}
          className="flex items-center gap-2 rounded-xl gradient-reddit px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          Start Raid Simulation
        </button>
        <button
          type="button"
          disabled={loading || !isRunning}
          onClick={stop}
          className="flex items-center gap-2 rounded-xl border border-danger/30 bg-danger/10 px-4 py-2 text-sm font-semibold text-danger disabled:opacity-50"
        >
          <Square className="h-4 w-4" /> Stop
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={reset}
          className="flex items-center gap-2 rounded-xl border border-pulse-border px-4 py-2 text-sm text-pulse-silver disabled:opacity-50"
        >
          <RotateCcw className="h-4 w-4" /> Reset
        </button>
      </div>

      {isRunning && (
        <StatusBadge variant="danger" dot className="mt-3">
          Simulation active
        </StatusBadge>
      )}

      <div className="mt-4 max-h-32 overflow-y-auto scrollbar-thin">
        {(active?.events || status?.active?.events || [])
          .slice()
          .reverse()
          .slice(0, 8)
          .map((ev) => (
            <p key={ev.tickId || ev.at} className="border-b border-pulse-border/50 py-1 text-xs text-pulse-silver">
              {ev.message}
            </p>
          ))}
      </div>
    </GlassCard>
  )
}
