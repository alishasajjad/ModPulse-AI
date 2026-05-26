import { motion } from 'framer-motion'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { AlertTriangle } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useModPulse } from '@/hooks/useModPulse'
import {
  communityEmergency as staticEmergency,
  severityDistribution as staticDistribution,
} from '@/data/alertsCenter'
import { cn } from '@/utils/cn'

const levelVariant = { critical: 'critical', high: 'high', medium: 'medium', low: 'success' }

export function CommunityEmergencyOverview() {
  const { alerts } = useModPulse()
  const communityEmergency = alerts?.overview?.data?.communities ?? staticEmergency
  const severityDistribution = alerts?.overview?.data?.severityDistribution ?? staticDistribution

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <GlassCard>
        <SectionHeader
          title="Community Emergency Status"
          subtitle="Real-time risk levels by subreddit"
          badge={<AlertTriangle className="h-4 w-4 text-danger" />}
        />
        <ul className="mt-4 space-y-2">
          {communityEmergency.map((c, i) => (
            <motion.li
              key={c.name}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3 rounded-xl border border-pulse-border bg-pulse-elevated/40 p-3"
            >
              <div
                className={cn(
                  'h-10 w-1 rounded-full',
                  c.level === 'critical' && 'bg-danger',
                  c.level === 'high' && 'bg-reddit',
                  c.level === 'medium' && 'bg-warning',
                  c.level === 'low' && 'bg-success',
                )}
              />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-pulse-white">{c.name}</p>
                <p className="text-[10px] text-pulse-gray">{c.alerts} active alerts</p>
              </div>
              <div className="text-right">
                <StatusBadge variant={levelVariant[c.level]} dot className="capitalize">
                  {c.level}
                </StatusBadge>
                <p className="mt-1 font-mono text-xs text-pulse-silver">{c.risk}% risk</p>
              </div>
            </motion.li>
          ))}
        </ul>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Severity Distribution" subtitle="Active alert breakdown" />
        <div className="mx-auto mt-4 h-56 w-full max-w-xs">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={severityDistribution}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
                animationDuration={1000}
              >
                {severityDistribution.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: '#141414',
                  border: '1px solid #1f1f1f',
                  borderRadius: '12px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          {severityDistribution.map((d) => (
            <span key={d.name} className="flex items-center gap-1.5 text-[10px] text-pulse-gray">
              <span className="h-2 w-2 rounded-full" style={{ background: d.fill }} />
              {d.name}: {d.value}
            </span>
          ))}
        </div>
      </GlassCard>
    </div>
  )
}
