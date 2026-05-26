import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useModPulse } from '@/hooks/useModPulse'
import { highRiskUsers as staticUsers } from '@/data/threatDetection'

export function HighRiskUsersTable() {
  const { threat, investigateUserAction } = useModPulse()
  const data = threat?.highRiskUsers?.length ? threat.highRiskUsers : staticUsers

  return (
    <GlassCard padding="none">
      <div className="p-6 pb-0">
        <SectionHeader
          title="High-Risk Users Intelligence"
          subtitle="Threat actors & recommended actions"
        />
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead>
            <tr className="border-y border-pulse-border bg-pulse-elevated/50 text-xs uppercase tracking-wider text-pulse-gray">
              <th className="px-6 py-3 font-medium">Username</th>
              <th className="px-4 py-3 font-medium">Classification</th>
              <th className="px-4 py-3 font-medium">Threat Score</th>
              <th className="px-4 py-3 font-medium">Communities</th>
              <th className="px-4 py-3 font-medium">Behavior Pattern</th>
              <th className="px-4 py-3 font-medium">Last Activity</th>
              <th className="px-6 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <motion.tr
                key={row.user}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="border-b border-pulse-border/50 transition-colors hover:bg-danger/5"
              >
                <td className="px-6 py-4 font-medium text-danger">{row.user}</td>
                <td className="px-4 py-4">
                  <StatusBadge variant={row.risk >= 90 ? 'critical' : 'high'}>
                    {row.classification}
                  </StatusBadge>
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-16 overflow-hidden rounded-full bg-pulse-muted">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-warning via-reddit to-danger"
                        style={{ width: `${row.risk}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs font-bold text-danger">{row.risk}%</span>
                  </div>
                </td>
                <td className="px-4 py-4 text-pulse-silver">{row.communities}</td>
                <td className="max-w-[140px] truncate px-4 py-4 text-xs text-pulse-silver" title={row.pattern}>
                  {row.pattern}
                </td>
                <td className="px-4 py-4 text-xs text-pulse-gray">{row.lastActivity}</td>
                <td className="px-6 py-4">
                  <button
                    type="button"
                    onClick={() => investigateUserAction(row.user, threat?.overview?.data?.subreddit || 'r/platform')}
                    className="rounded-lg border border-danger/30 bg-danger/10 px-2.5 py-1 text-xs font-semibold text-danger transition-colors hover:bg-danger/20"
                  >
                    {row.action || 'Investigate'}
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </GlassCard>
  )
}
