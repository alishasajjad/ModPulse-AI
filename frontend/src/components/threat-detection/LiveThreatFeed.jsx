import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useModPulse } from '@/hooks/useModPulse'
import { threatFeed as staticFeed, feedTypeConfig, severityGlow } from '@/data/threatDetection'
import { formatRelativeTime } from '@/utils/formatters'
import { cn } from '@/utils/cn'

export function LiveThreatFeed() {
  const { threat } = useModPulse()
  const data = threat?.feed?.length ? threat.feed : staticFeed

  return (
    <GlassCard
      className="flex max-h-[calc(100vh-8rem)] flex-col lg:sticky lg:top-20"
      padding="default"
    >
      <SectionHeader
        title="Live Threat Feed"
        subtitle="Real-time incident stream"
        badge={
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-danger opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-danger" />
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
                severityGlow[item.severity] ?? severityGlow.low,
              )}
            >
              <div className="flex gap-3">
                <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg', config.bg, config.color)}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="font-medium text-pulse-white">{item.title}</p>
                    <StatusBadge variant={item.severity} dot>
                      {item.severity}
                    </StatusBadge>
                  </div>
                  <p className="mt-1 text-sm font-medium text-reddit">{item.subreddit}</p>
                  <div className="mt-2 flex flex-wrap gap-3 text-[11px]">
                    <span className="text-pulse-gray">
                      Risk: <span className="font-mono font-bold text-danger">{item.risk}%</span>
                    </span>
                    <span className="text-pulse-gray">
                      Impact: <span className="capitalize text-warning">{item.impact}</span>
                    </span>
                    <span className="text-pulse-gray">
                      {formatRelativeTime(new Date(item.time))}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-pulse-silver">{item.explanation}</p>
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-pulse-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.risk}%` }}
                      transition={{ duration: 0.6, delay: i * 0.05 }}
                      className="h-full rounded-full bg-gradient-to-r from-warning via-reddit to-danger"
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
