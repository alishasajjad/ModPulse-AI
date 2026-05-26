import { motion } from 'framer-motion'
import { Flame, MessageSquare } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useModPulse } from '@/hooks/useModPulse'
import { heatedDiscussions as staticDiscussions } from '@/data/communityIntelligence'
import { cn } from '@/utils/cn'

export function HeatedDiscussionPanel() {
  const { community } = useModPulse()
  const data = community?.heatedDiscussions?.length ? community.heatedDiscussions : staticDiscussions

  return (
    <GlassCard className="border-reddit/10">
      <SectionHeader
        title="Heated Discussion Monitoring"
        subtitle="Controversial threads & conflict escalation"
        badge={<Flame className="h-4 w-4 text-reddit" />}
      />

      <ul className="mt-4 space-y-3">
        {data.map((thread, i) => (
          <motion.li
            key={thread.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="rounded-xl border border-pulse-border bg-pulse-elevated/40 p-4 transition-all hover:border-reddit/25"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-pulse-white">{thread.thread}</p>
                <p className="mt-0.5 text-xs text-violet-400">{thread.community}</p>
              </div>
              <StatusBadge variant={thread.score >= 85 ? 'critical' : 'high'}>
                {thread.score} instability
              </StatusBadge>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-pulse-black/40 py-2">
                <p className="text-[10px] text-pulse-gray">Controversy</p>
                <p className="text-sm font-bold text-reddit">{thread.controversy}%</p>
              </div>
              <div className="rounded-lg bg-pulse-black/40 py-2">
                <p className="text-[10px] text-pulse-gray">Escalation</p>
                <p className="text-sm font-bold text-danger">{thread.escalation}%</p>
              </div>
              <div className="rounded-lg bg-pulse-black/40 py-2">
                <p className="text-[10px] text-pulse-gray">Comments</p>
                <p className="text-sm font-bold text-pulse-silver">{thread.comments.toLocaleString()}</p>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1 text-[10px] text-pulse-gray">
              <MessageSquare className="h-3 w-3" />
              Viral argument tracking active
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-pulse-muted">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${thread.escalation}%` }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className={cn(
                  'h-full rounded-full',
                  thread.escalation >= 80 ? 'bg-danger' : 'bg-gradient-to-r from-warning to-reddit',
                )}
              />
            </div>
          </motion.li>
        ))}
      </ul>
    </GlassCard>
  )
}
