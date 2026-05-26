import { motion, AnimatePresence } from 'framer-motion'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { liveFeed, feedTypeConfig } from '@/data/commandCenter'
import { useModPulse } from '@/hooks/useModPulse'
import { formatRelativeTime } from '@/utils/formatters'
import { cn } from '@/utils/cn'
import { EmptyState } from '@/components/ui/EmptyState'

export function LiveModerationFeed() {
  const { dashboard } = useModPulse()
  const feed = dashboard?.feed?.length ? dashboard.feed : liveFeed
  return (
    <GlassCard className="flex h-full max-h-[520px] flex-col lg:sticky lg:top-20" padding="default">
      <SectionHeader
        title="Live Moderation Activity"
        subtitle="Real-time event stream"
        badge={
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-reddit opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-reddit" />
          </span>
        }
      />

      <div className="mt-4 flex-1 space-y-2 overflow-y-auto pr-1 scrollbar-thin">
        {!feed.length && <EmptyState title="No live events" />}
        <AnimatePresence initial={false}>
          {feed.map((item, i) => {
            const config = feedTypeConfig[item.type]
            const Icon = config.icon

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="group rounded-xl border border-pulse-border bg-pulse-elevated/40 p-3 transition-all duration-300 hover:border-reddit/25 hover:bg-pulse-elevated/70"
              >
                <div className="flex gap-3">
                  <div
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                      config.bg,
                      config.color,
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-pulse-white">{item.title}</p>
                      <StatusBadge variant={item.severity} className="shrink-0 text-[10px]">
                        {item.severity}
                      </StatusBadge>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-pulse-silver">{item.detail}</p>
                    <div className="mt-1.5 flex items-center gap-2 text-[11px]">
                      <span className="font-medium text-reddit">{item.subreddit}</span>
                      <span className="text-pulse-gray">·</span>
                      <span className="text-pulse-gray">
                        {formatRelativeTime(new Date(item.time))}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </GlassCard>
  )
}
