import { motion } from 'framer-motion'
import { BarChart2, Cpu, Database, Download, RefreshCw } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useModPulse } from '@/hooks/useModPulse'
import { timeRangeLabels } from '@/data/analyticsCenter'
import { cn } from '@/utils/cn'

const ranges = ['24h', '7d', '30d']

export function AnalyticsHero() {
  const { range, setRange, refreshAnalyticsAction, exportAnalyticsAction, loading } = useModPulse()

  return (
    <GlassCard className="relative overflow-hidden border-info/20" padding="lg" glow>
      <div className="absolute inset-0 bg-gradient-to-br from-info/8 via-transparent to-reddit/5" />
      <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-info/10 blur-3xl" />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge variant="active" dot>Insights Engine Online</StatusBadge>
            <StatusBadge variant="success">96.8% Confidence</StatusBadge>
            <StatusBadge variant="neutral" dot>Processing Live</StatusBadge>
          </div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              <span className="bg-gradient-to-r from-info via-reddit to-success bg-clip-text text-transparent">
                Analytics
              </span>
              <span className="text-pulse-white"> Center</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-pulse-silver sm:text-base">
              Business intelligence for moderation performance, AI effectiveness, and community trends.
              Viewing <span className="font-semibold text-info">{timeRangeLabels[range].label}</span>.
            </p>
          </motion.div>
        </div>

        <div className="flex flex-col gap-3 sm:items-end">
          <div className="flex rounded-xl border border-pulse-border bg-pulse-elevated/60 p-1">
            {ranges.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={cn(
                  'rounded-lg px-4 py-2 text-xs font-semibold transition-all',
                  range === r
                    ? 'gradient-reddit text-white shadow-glow-subtle'
                    : 'text-pulse-gray hover:text-pulse-white',
                )}
              >
                {r}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={refreshAnalyticsAction}
              disabled={loading.analytics}
              className="flex items-center gap-2 rounded-xl border border-info/30 bg-info/10 px-3 py-2 text-xs font-semibold text-info disabled:opacity-50"
            >
              <RefreshCw className={cn('h-4 w-4', loading.analytics && 'animate-spin')} /> Refresh
            </button>
            <button
              type="button"
              onClick={exportAnalyticsAction}
              className="flex items-center gap-2 rounded-xl border border-pulse-border px-3 py-2 text-xs font-semibold text-pulse-silver hover:text-pulse-white"
            >
              <Download className="h-4 w-4" /> Export CSV
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-3 rounded-xl border border-info/30 bg-info/10 px-4 py-3">
              <div className="relative">
                <Cpu className="h-7 w-7 text-info" />
                <span className="absolute -right-0.5 -top-0.5 flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-info opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-info" />
                </span>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-info">Data Pipeline</p>
                <p className="text-sm font-semibold text-pulse-white">Streaming</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-pulse-border px-4 py-3">
              <Database className="h-5 w-5 text-success" />
              <BarChart2 className="h-5 w-5 text-reddit" />
              <span className="text-xs text-pulse-silver">2.4M events indexed</span>
            </div>
          </div>
        </div>
      </div>
    </GlassCard>
  )
}
