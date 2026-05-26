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
import { Link2, Network } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { useModPulse } from '@/hooks/useModPulse'
import {
  spamClusters as staticClusters,
  spamPropagation as staticPropagation,
} from '@/data/threatDetection'
import { theme } from '@/data/theme'

export function CoordinatedSpamSection() {
  const { threat } = useModPulse()
  const spamClusters = threat?.spamClusters?.length ? threat.spamClusters : staticClusters
  const spamPropagation = threat?.spamPropagation?.length ? threat.spamPropagation : staticPropagation

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <GlassCard>
        <SectionHeader
          title="Coordinated Spam Detection"
          subtitle="Network clusters & duplicate analysis"
          badge={<Network className="h-4 w-4 text-reddit" />}
        />
        <ul className="mt-4 space-y-3">
          {spamClusters.map((cluster, i) => (
            <motion.li
              key={cluster.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-xl border border-pulse-border bg-pulse-elevated/40 p-4"
            >
              <div className="flex items-start justify-between">
                <p className="font-medium text-pulse-white">{cluster.name}</p>
                <StatusBadge variant="high">{cluster.confidence}% AI</StatusBadge>
              </div>
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-pulse-gray">
                <span className="flex items-center gap-1">
                  <Link2 className="h-3.5 w-3.5 text-reddit" />
                  {cluster.accounts} accounts
                </span>
                <span>{cluster.links} duplicate links</span>
                <span>{cluster.subreddits} subreddits</span>
              </div>
              <div className="mt-3 flex gap-1">
                {Array.from({ length: Math.min(cluster.accounts, 12) }).map((_, j) => (
                  <div
                    key={j}
                    className="h-2 w-2 rounded-full bg-reddit/60"
                    style={{ opacity: 0.4 + (j / 12) * 0.6 }}
                  />
                ))}
              </div>
            </motion.li>
          ))}
        </ul>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Spam Propagation" subtitle="Spread velocity — last 6 hours" />
        <div className="mt-4 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={spamPropagation}>
              <defs>
                <linearGradient id="spamProp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={theme.colors.reddit} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={theme.colors.reddit} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="hour" stroke={theme.chart.axis} fontSize={11} />
              <YAxis stroke={theme.chart.axis} fontSize={11} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="spread" name="Posts" stroke={theme.colors.reddit} fill="url(#spamProp)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  )
}
