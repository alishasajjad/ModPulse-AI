import { motion } from 'framer-motion'
import { Activity, Bot, MessageSquare, TrendingUp, Users, Vote } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useModPulse } from '@/hooks/useModPulse'
import { suspiciousActivity as staticActivity } from '@/data/threatDetection'

const typeIcons = {
  'Rapid Posting': TrendingUp,
  'Bot-Like Behavior': Bot,
  'Engagement Anomaly': Activity,
  'Comment Burst': MessageSquare,
  'Vote Manipulation': Vote,
  'Behavior Anomaly': Users,
}

export function SuspiciousActivityPanel() {
  const { threat } = useModPulse()
  const data = threat?.suspicious?.length ? threat.suspicious : staticActivity

  return (
    <GlassCard>
      <SectionHeader
        title="Suspicious Activity Monitoring"
        subtitle="Anomaly detection & behavior analysis"
      />

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {data.map((item, i) => {
          const Icon = typeIcons[item.type] ?? Activity
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="rounded-xl border border-pulse-border bg-pulse-elevated/40 p-4 transition-all hover:border-reddit/25"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-reddit-soft text-reddit">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-pulse-white">{item.type}</p>
                    <p className="text-2xl font-bold text-reddit">{item.count}</p>
                  </div>
                </div>
                <StatusBadge variant={item.severity} dot>
                  {item.severity}
                </StatusBadge>
              </div>
              <p className="mt-2 text-xs text-pulse-silver">{item.detail}</p>
            </motion.div>
          )
        })}
      </div>
    </GlassCard>
  )
}
