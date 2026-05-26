import { useEffect, useState } from 'react'
import { Activity } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { osApi } from '@/services/api/osApi'
import { subscribeSocket } from '@/services/socketService'
import { cn } from '@/utils/cn'

export function LiveHeatmapPanel({ subreddit = 'all' }) {
  const [metrics, setMetrics] = useState(null)

  useEffect(() => {
    const load = () =>
      osApi.getLiveMetrics(subreddit).then((res) => setMetrics(res?.data)).catch(() => {})
    load()
    const unsub = subscribeSocket('analytics:live-metrics', (p) => {
      setMetrics((prev) => ({ ...prev, ...p }))
    })
    const interval = setInterval(load, 15000)
    return () => {
      unsub()
      clearInterval(interval)
    }
  }, [subreddit])

  const cells = Array.isArray(metrics?.heatmap) ? metrics.heatmap : []
  const keywords = metrics?.trendingKeywords || []

  return (
    <GlassCard>
      <SectionHeader
        title="Live Toxic Activity"
        subtitle="Real-time heatmap & community health"
        badge={<Activity className="h-4 w-4 text-reddit" />}
      />
      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
        <div className="rounded-xl border border-pulse-border p-2">
          <p className="text-xs text-pulse-gray">Health</p>
          <p className="font-bold text-success">{metrics?.communityHealthScore ?? '—'}%</p>
        </div>
        <div className="rounded-xl border border-pulse-border p-2">
          <p className="text-xs text-pulse-gray">Workload</p>
          <p className="font-bold">{metrics?.moderatorWorkload ?? '—'}%</p>
        </div>
        <div className="rounded-xl border border-pulse-border p-2">
          <p className="text-xs text-pulse-gray">Threat trend</p>
          <p className="font-bold text-danger">{metrics?.threatSeverityTrend ?? '—'}%</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-6 gap-1">
        {(cells.length > 0 ? cells.slice(0, 24) : Array.from({ length: 24 }, (_, i) => ({ intensity: (i % 5) * 0.2 }))).map(
          (cell, i) => (
            <div
              key={cell.hour ?? cell.zone ?? i}
              className={cn('aspect-square rounded', 'bg-reddit')}
              style={{ opacity: Math.max(0.08, cell.intensity ?? cell.value ?? 0.3) }}
              title={cell.hour || cell.zone}
            />
          ),
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-1">
        {keywords.map((k) => (
          <span key={k} className="rounded-lg border border-danger/20 bg-danger/10 px-2 py-0.5 text-xs text-danger">
            #{k}
          </span>
        ))}
      </div>
    </GlassCard>
  )
}
