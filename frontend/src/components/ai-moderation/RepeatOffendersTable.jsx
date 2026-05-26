import { motion } from 'framer-motion'
import { TrendingDown, TrendingUp, Minus } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useModPulse } from '@/hooks/useModPulse'
import { repeatOffenders as staticOffenders } from '@/data/aiModeration'
import { cn } from '@/utils/cn'

const trendIcon = {
  up: TrendingUp,
  down: TrendingDown,
  stable: Minus,
}

export function RepeatOffendersTable() {
  const { moderation } = useModPulse()
  const logs = moderation?.logs?.data ?? moderation?.logs ?? []
  const fromLogs = logs
    .filter((l) => (l.riskScore ?? 0) >= 70)
    .slice(0, 8)
    .map((l) => ({
      user: l.username ?? l.user ?? 'u/unknown',
      violations: l.violationCount ?? 1,
      communities: l.subreddit ?? 1,
      impact: l.riskScore >= 90 ? 'critical' : 'high',
      trend: 'up',
      lastAction: l.recommendedAction ?? 'Flagged',
      risk: l.riskScore ?? 70,
    }))
  const data = fromLogs.length ? fromLogs : staticOffenders

  return (
    <GlassCard padding="none">
      <div className="p-6 pb-0">
        <SectionHeader
          title="Repeat Offender Tracking"
          subtitle="High-risk users & escalation trends"
        />
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-y border-pulse-border bg-pulse-elevated/50 text-xs uppercase tracking-wider text-pulse-gray">
              <th className="px-6 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Violations</th>
              <th className="px-4 py-3 font-medium">Communities</th>
              <th className="px-4 py-3 font-medium">Impact</th>
              <th className="px-4 py-3 font-medium">Trend</th>
              <th className="px-4 py-3 font-medium">Risk</th>
              <th className="px-6 py-3 font-medium">Last Action</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => {
              const TrendIcon = trendIcon[row.trend] ?? Minus
              return (
                <motion.tr
                  key={row.user}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b border-pulse-border/50 transition-colors hover:bg-pulse-elevated/30"
                >
                  <td className="px-6 py-4 font-medium text-reddit">{row.user}</td>
                  <td className="px-4 py-4 font-bold text-pulse-white">{row.violations}</td>
                  <td className="px-4 py-4 text-pulse-silver">{row.communities}</td>
                  <td className="px-4 py-4">
                    <StatusBadge variant={row.impact === 'critical' ? 'critical' : row.impact === 'high' ? 'high' : 'medium'}>
                      {row.impact}
                    </StatusBadge>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 text-xs font-medium',
                        row.trend === 'up' && 'text-danger',
                        row.trend === 'down' && 'text-success',
                        row.trend === 'stable' && 'text-pulse-gray',
                      )}
                    >
                      <TrendIcon className="h-3.5 w-3.5" />
                      {row.trend}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-12 overflow-hidden rounded-full bg-pulse-muted">
                        <div
                          className="h-full rounded-full gradient-reddit"
                          style={{ width: `${row.risk}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs text-reddit">{row.risk}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-pulse-silver">{row.lastAction}</td>
                </motion.tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </GlassCard>
  )
}
