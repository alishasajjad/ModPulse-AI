import { useCallback, useEffect, useState } from 'react'
import { Play, Pause, SkipForward, SkipBack, Clock } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { osApi } from '@/services/api/osApi'

export function ThreatTimelineReplay({ incidentId, type = 'simulation' }) {
  const [steps, setSteps] = useState([])
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    if (!incidentId) return
    setLoading(true)
    try {
      const res = await osApi.getTimeline(incidentId, type)
      setSteps(res?.data?.steps || [])
      setIndex(0)
    } catch {
      setSteps([])
    } finally {
      setLoading(false)
    }
  }, [incidentId, type])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    if (!playing || steps.length === 0) return undefined
    const t = setInterval(() => {
      setIndex((i) => (i >= steps.length - 1 ? 0 : i + 1))
    }, 2000)
    return () => clearInterval(t)
  }, [playing, steps.length])

  const current = steps[index]

  if (!incidentId) {
    return (
      <GlassCard>
        <p className="text-sm text-pulse-gray">Start a raid simulation to replay its timeline.</p>
      </GlassCard>
    )
  }

  return (
    <GlassCard>
      <SectionHeader
        title="Threat Timeline Replay"
        subtitle="Step-by-step incident playback"
        badge={<Clock className="h-4 w-4 text-reddit" />}
      />
      {loading ? (
        <p className="mt-4 text-sm text-pulse-gray">Loading timeline…</p>
      ) : (
        <>
          <div className="mt-4 rounded-xl border border-pulse-border bg-pulse-elevated/50 p-4">
            <p className="text-xs uppercase text-pulse-gray">{current?.phase || '—'}</p>
            <p className="mt-1 font-medium text-pulse-white">{current?.label || 'No events'}</p>
            <p className="mt-1 text-xs text-pulse-silver">
              {current?.at ? new Date(current.at).toLocaleString() : ''}
            </p>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button type="button" onClick={() => setIndex((i) => Math.max(0, i - 1))} className="rounded-lg border border-pulse-border p-2">
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="rounded-lg gradient-reddit p-2 text-white"
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => Math.min(steps.length - 1, i + 1))}
              className="rounded-lg border border-pulse-border p-2"
            >
              <SkipForward className="h-4 w-4" />
            </button>
            <span className="text-xs text-pulse-gray">
              {index + 1} / {steps.length || 1}
            </span>
          </div>
          <div className="mt-4 space-y-1 max-h-40 overflow-y-auto scrollbar-thin">
            {steps.map((s, i) => (
              <button
                key={s.id || i}
                type="button"
                onClick={() => setIndex(i)}
                className={`w-full rounded-lg px-2 py-1 text-left text-xs ${
                  i === index ? 'bg-reddit-soft text-reddit' : 'text-pulse-gray hover:bg-pulse-elevated'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </>
      )}
    </GlassCard>
  )
}
