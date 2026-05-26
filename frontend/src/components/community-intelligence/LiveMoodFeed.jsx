import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useModPulse } from '@/hooks/useModPulse'
import { moodFeed as staticFeed, feedTypeConfig, moodGlow } from '@/data/communityIntelligence'
import { formatRelativeTime } from '@/utils/formatters'
import { cn } from '@/utils/cn'

const moodVariant = {
  positive: 'success',
  negative: 'high',
  volatile: 'critical',
  unstable: 'medium',
  neutral: 'neutral',
  improving: 'success',
}

export function LiveMoodFeed() {
  const { community } = useModPulse()
  const data = community?.moodFeed?.length ? community.moodFeed : staticFeed

  return (
    <GlassCard
      className="flex max-h-[calc(100vh-8rem)] flex-col lg:sticky lg:top-20"
      padding="default"
    >
      <SectionHeader
        title="Live Community Mood Feed"
        subtitle="Real-time emotional intelligence stream"
        badge={
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-violet-400" />
          </span>
        }
      />

      <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1 scrollbar-thin">
        {data.map((item, i) => {
          const config = feedTypeConfig[item.type]
          const Icon = config.icon

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={cn(
                'rounded-xl border bg-pulse-elevated/50 p-4 transition-all duration-300',
                moodGlow[item.mood] ?? moodGlow.neutral,
                config.glow,
              )}
            >
              <div className="flex gap-3">
                <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg', config.bg, config.color)}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="font-medium text-pulse-white">{item.title}</p>
                    <StatusBadge variant={moodVariant[item.mood] ?? 'neutral'} className="capitalize">
                      {item.mood}
                    </StatusBadge>
                  </div>
                  <p className="mt-1 text-sm font-medium text-violet-400">{item.community}</p>
                  <div className="mt-2 flex flex-wrap gap-3 text-[11px]">
                    <span className="text-pulse-gray">
                      Sentiment:{' '}
                      <span className={cn('font-bold', item.sentiment >= 70 ? 'text-success' : item.sentiment >= 50 ? 'text-warning' : 'text-danger')}>
                        {item.sentiment}%
                      </span>
                    </span>
                    <span className="text-pulse-gray">
                      Stability: <span className="font-mono text-pulse-silver">{item.stability}%</span>
                    </span>
                    <span className="capitalize text-pulse-gray">Impact: {item.impact}</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-pulse-silver">{item.explanation}</p>
                  <p className="mt-1 text-[10px] text-pulse-gray">{formatRelativeTime(new Date(item.time))}</p>
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-pulse-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.sentiment}%` }}
                      transition={{ duration: 0.5, delay: i * 0.05 }}
                      className={cn(
                        'h-full rounded-full',
                        item.sentiment >= 70 ? 'bg-success' : item.sentiment >= 50 ? 'bg-warning' : 'bg-gradient-to-r from-reddit to-danger',
                      )}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </GlassCard>
  )
}
