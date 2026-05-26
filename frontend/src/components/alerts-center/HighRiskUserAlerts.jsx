import { motion } from 'framer-motion'
import { Users } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useModPulse } from '@/hooks/useModPulse'
import { highRiskUsers as staticUsers } from '@/data/alertsCenter'

export function HighRiskUserAlerts() {
  const { alerts } = useModPulse()
  const data = alerts?.highRiskUsers?.length ? alerts.highRiskUsers : staticUsers

  return (
    <GlassCard>
      <SectionHeader
        title="High Risk User Alerts"
        subtitle="Suspicious behavior & repeat offenders"
        badge={<Users className="h-4 w-4 text-reddit" />}
      />
      <ul className="mt-4 space-y-3">
        {data.map((user, i) => (
          <motion.li
            key={user.user}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className="rounded-xl border border-pulse-border bg-pulse-elevated/40 p-4 transition-all hover:border-danger/25"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-medium text-danger">{user.user}</p>
                <StatusBadge variant={user.severity} className="mt-1">
                  {user.classification}
                </StatusBadge>
              </div>
              <span className="font-mono text-lg font-bold text-danger">{user.risk}%</span>
            </div>
            <p className="mt-2 text-xs text-pulse-silver">{user.anomaly}</p>
            <button
              type="button"
              className="mt-2 text-xs font-semibold text-reddit hover:underline"
            >
              AI suggests: {user.action}
            </button>
          </motion.li>
        ))}
      </ul>
    </GlassCard>
  )
}
