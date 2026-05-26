import { motion } from 'framer-motion'
import { Brain, Heart, RefreshCw, Sparkles, Waves } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useModPulse } from '@/hooks/useModPulse'

export function IntelligenceHero() {
  const { community, refreshCommunityAction } = useModPulse()
  const stability = community?.metrics?.find((m) => m.id === 'stability')?.value ?? '84%'
  return (
    <GlassCard
      className="relative overflow-hidden border-violet-500/20"
      padding="lg"
      glow
    >
      <div className="absolute inset-0 bg-gradient-to-br from-violet-500/8 via-transparent to-reddit/5" />
      <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-violet-500/10 blur-3xl" />
      <div className="absolute -bottom-8 left-1/4 h-32 w-32 rounded-full bg-reddit/5 blur-2xl" />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge variant="active" dot>Sentiment Monitoring Live</StatusBadge>
            <StatusBadge variant="success" dot>12 Communities Analyzed</StatusBadge>
            <StatusBadge variant="medium">Trend: Mixed Positive</StatusBadge>
          </div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              <span className="bg-gradient-to-r from-violet-400 via-reddit to-reddit-light bg-clip-text text-transparent">
                Community Intelligence
              </span>
              <span className="text-pulse-white"> Center</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-pulse-silver sm:text-base">
              AI emotional analysis & behavioral intelligence across Reddit communities.
              Processing <span className="font-semibold text-violet-400">1.8M sentiment signals/hr</span>.
            </p>
          </motion.div>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-3 rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-3">
            <div className="relative">
              <Brain className="h-8 w-8 text-violet-400" />
              <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-violet-400" />
              </span>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-violet-400">Emotion Engine</p>
              <p className="text-sm font-semibold text-pulse-white">Analyzing</p>
            </div>
          </div>

          <div className="rounded-xl border border-success/25 bg-success/10 px-4 py-3">
            <div className="flex items-center gap-2">
              <Heart className="h-6 w-6 text-success" />
              <div>
                <p className="text-[10px] text-pulse-gray">Stability</p>
                <p className="text-2xl font-bold text-success">84%</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-pulse-border bg-pulse-elevated/60 px-4 py-3">
            <div className="flex items-center gap-2">
              <Waves className="h-6 w-6 text-reddit" />
              <div>
                <p className="text-[10px] text-pulse-gray">Sentiment</p>
                <p className="text-2xl font-bold text-reddit">76</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-pulse-border px-4 py-3">
            <button
              type="button"
              onClick={refreshCommunityAction}
              className="flex items-center gap-2 text-xs font-medium text-pulse-silver hover:text-reddit"
            >
              <RefreshCw className="h-4 w-4" /> Refresh sentiment
            </button>
            <Sparkles className="h-5 w-5 text-violet-400" />
            <span className="text-xs font-medium text-pulse-silver">Stability {stability}</span>
          </div>
        </div>
      </div>
    </GlassCard>
  )
}
