import { motion } from 'framer-motion'
import { Users, AlertCircle } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { behaviorClusters, behaviorAnomalies } from '@/data/communityIntelligence'
import { cn } from '@/utils/cn'

const colorMap = {
  success: 'border-success/20 bg-success/10 text-success',
  danger: 'border-danger/20 bg-danger/10 text-danger',
  warning: 'border-warning/20 bg-warning/10 text-warning',
  violet: 'border-violet-500/20 bg-violet-500/10 text-violet-400',
  neutral: 'border-pulse-border bg-pulse-elevated/40 text-pulse-silver',
}

export function BehaviorAnalytics() {
  return (
    <GlassCard>
      <SectionHeader
        title="Behavior Analytics Engine"
        subtitle="User patterns, clustering & anomalies"
        badge={<Users className="h-4 w-4 text-violet-400" />}
      />

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {behaviorClusters.map((cluster, i) => (
          <motion.div
            key={cluster.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={cn('rounded-xl border p-4', colorMap[cluster.color])}
          >
            <p className="text-sm font-medium">{cluster.label}</p>
            <p className="mt-1 text-2xl font-bold text-pulse-white">
              {cluster.count >= 1000 ? `${(cluster.count / 1000).toFixed(1)}K` : cluster.count}
            </p>
            <p className="mt-1 text-[10px] capitalize opacity-80">Trend: {cluster.trend}</p>
          </motion.div>
        ))}
      </div>

      <div className="mt-6">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-pulse-gray">
          Engagement Anomalies
        </p>
        <ul className="space-y-2">
          {behaviorAnomalies.map((a, i) => (
            <motion.li
              key={a.type}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 + i * 0.08 }}
              className="flex items-center justify-between rounded-xl border border-pulse-border bg-pulse-elevated/40 px-4 py-3"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-warning" />
                <div>
                  <p className="text-sm font-medium text-pulse-white">{a.type}</p>
                  <p className="text-xs text-pulse-gray">{a.detail}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-pulse-silver">{a.users} users</span>
                <StatusBadge variant={a.severity}>{a.severity}</StatusBadge>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </GlassCard>
  )
}
