import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { participationFlow } from '@/data/communityIntelligence'
import { formatNumber } from '@/utils/formatters'

export function ParticipationFlow() {
  const max = Math.max(...participationFlow.map((p) => p.value))

  return (
    <GlassCard>
      <SectionHeader
        title="Participation Flow"
        subtitle="User engagement funnel across community tiers"
      />

      <div className="mt-6 space-y-2">
        {participationFlow.map((stage, i) => {
          const widthPct = (stage.value / max) * 100
          return (
            <motion.div
              key={stage.stage}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-3"
            >
              <span className="w-24 shrink-0 text-right text-xs text-pulse-silver">{stage.stage}</span>
              <div className="relative flex-1">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${widthPct}%` }}
                  transition={{ duration: 0.7, delay: i * 0.1 }}
                  className="flex h-10 items-center rounded-r-lg bg-gradient-to-r from-violet-600/60 via-reddit/50 to-reddit/30 px-3"
                  style={{ minWidth: '60px' }}
                >
                  <span className="text-xs font-bold text-pulse-white">{formatNumber(stage.value)}</span>
                </motion.div>
                {i < participationFlow.length - 1 && (
                  <div className="absolute -bottom-1 left-1/2 h-2 w-px bg-pulse-border" />
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </GlassCard>
  )
}
