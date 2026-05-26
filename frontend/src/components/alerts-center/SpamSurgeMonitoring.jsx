import { motion } from 'framer-motion'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Network, Zap } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { useModPulse } from '@/hooks/useModPulse'
import { spamSurgeData as staticSurge, spamIndicators as staticIndicators } from '@/data/alertsCenter'
import { theme } from '@/data/theme'

export function SpamSurgeMonitoring() {
  const { alerts } = useModPulse()
  const spamSurgeData = alerts?.overview?.data?.spam?.surge ?? staticSurge
  const spamIndicators = alerts?.overview?.data?.spam?.indicators ?? staticIndicators

  return (
    <GlassCard className="border-warning/10">
      <SectionHeader
        title="Spam Surge Monitoring"
        subtitle="Coordinated spikes & bot detection"
        badge={<Zap className="h-4 w-4 text-warning" />}
      />

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {spamIndicators.map((ind, i) => (
          <motion.div
            key={ind.label}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.06 }}
            className="flex items-center justify-between rounded-lg border border-pulse-border bg-pulse-elevated/40 px-3 py-2"
          >
            <span className="text-xs text-pulse-silver">{ind.label}</span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-warning">{ind.value}%</span>
              <StatusBadge variant={ind.status} className="text-[9px]">{ind.status}</StatusBadge>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-4 h-44">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={spamSurgeData}>
            <defs>
              <linearGradient id="spamAlert" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#eab308" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#eab308" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="time" stroke={theme.chart.axis} fontSize={10} />
            <YAxis stroke={theme.chart.axis} fontSize={10} />
            <Tooltip content={<ChartTooltip />} />
            <Area type="monotone" dataKey="detected" name="Detected" stroke="#eab308" fill="url(#spamAlert)" strokeWidth={2} />
            <Area type="monotone" dataKey="blocked" name="Blocked" stroke="#22c55e" fill="transparent" strokeWidth={2} strokeDasharray="4 4" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-3 flex items-center gap-1 text-[10px] text-pulse-gray">
        <Network className="h-3 w-3 text-reddit" />
        3 spam networks linked — 47 accounts flagged
      </p>
    </GlassCard>
  )
}
