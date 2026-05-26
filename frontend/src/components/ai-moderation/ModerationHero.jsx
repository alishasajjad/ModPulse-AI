import { motion } from 'framer-motion'
import { Bot, Cpu, Filter, Sparkles } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useModPulse } from '@/hooks/useModPulse'
import { moderationQueue as staticQueue } from '@/data/aiModeration'

export function ModerationHero() {
  const { moderation } = useModPulse()
  const queueCount = moderation?.queue?.length ?? staticQueue.length

  return (
    <GlassCard className="relative overflow-hidden" padding="lg" glow>
      <div className="absolute inset-0 gradient-mesh opacity-50" />
      <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-reddit/10 blur-3xl" />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge variant="active" dot>AI Engine Online</StatusBadge>
            <StatusBadge variant="success" dot>Real-Time Monitoring</StatusBadge>
          </div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              <span className="text-gradient-reddit">AI Moderation</span>
              <span className="text-pulse-white"> Center</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-pulse-silver sm:text-base">
              Ensemble toxicity & spam classification with contextual reasoning. Processing{' '}
              <span className="font-semibold text-reddit">1,247 flags/hr</span> across connected communities.
            </p>
          </motion.div>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-3 rounded-xl border border-reddit/25 bg-reddit-soft/40 px-4 py-3">
            <div className="relative">
              <Cpu className="h-8 w-8 text-reddit" />
              <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-reddit opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-reddit" />
              </span>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-reddit">Processing</p>
              <p className="text-sm font-semibold text-pulse-white">PulseGuard v3</p>
            </div>
          </div>

          <div className="rounded-xl border border-pulse-border bg-pulse-elevated/60 px-4 py-3">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-reddit" />
              <div>
                <p className="text-[10px] text-pulse-gray">Queue</p>
                <p className="text-2xl font-bold text-pulse-white">{queueCount}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-success/25 bg-success/10 px-4 py-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-success" />
              <div>
                <p className="text-[10px] text-pulse-gray">AI Confidence</p>
                <p className="text-2xl font-bold text-success">94.6%</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-pulse-border px-4 py-3">
            <Bot className="h-6 w-6 text-reddit animate-pulse" />
            <span className="text-xs font-medium text-pulse-silver">4 models active</span>
          </div>
        </div>
      </div>
    </GlassCard>
  )
}
