import { motion } from 'framer-motion'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { useModPulse } from '@/hooks/useModPulse'
import { engagementData as staticEngagement } from '@/data/commandCenter'
import { theme } from '@/data/theme'

export function EngagementAnalytics() {
  const { dashboard } = useModPulse()
  const data = dashboard?.engagementData ?? staticEngagement
  const avgHealthy =
    data.reduce((s, d) => s + d.healthy, 0) / data.length
  const avgToxic =
    data.reduce((s, d) => s + d.toxic, 0) / data.length

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <GlassCard className="lg:col-span-2">
        <SectionHeader
          title="Engagement Quality Analytics"
          subtitle="Healthy discussion vs toxic engagement"
        />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-6 h-72"
        >
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data}>
              <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" stroke={theme.chart.axis} fontSize={12} />
              <YAxis yAxisId="left" stroke={theme.chart.axis} fontSize={12} />
              <YAxis yAxisId="right" orientation="right" stroke={theme.chart.axis} fontSize={12} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar
                yAxisId="left"
                dataKey="healthy"
                name="Healthy %"
                fill="#22c55e"
                radius={[4, 4, 0, 0]}
                animationDuration={1200}
              />
              <Bar
                yAxisId="left"
                dataKey="toxic"
                name="Toxic %"
                fill={theme.colors.reddit}
                radius={[4, 4, 0, 0]}
                animationDuration={1200}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="participation"
                name="Participation"
                stroke={theme.colors.redditLight}
                strokeWidth={2}
                dot={{ fill: theme.colors.redditLight }}
                animationDuration={1200}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </motion.div>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Quality Snapshot" subtitle="7-day averages" />
        <div className="mt-6 space-y-6">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="rounded-xl border border-success/20 bg-success/10 p-4 text-center"
          >
            <p className="text-3xl font-bold text-success">{avgHealthy.toFixed(1)}%</p>
            <p className="mt-1 text-sm text-pulse-silver">Healthy Discussion Score</p>
          </motion.div>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="rounded-xl border border-reddit/20 bg-reddit-soft p-4 text-center"
          >
            <p className="text-3xl font-bold text-reddit">{avgToxic.toFixed(1)}%</p>
            <p className="mt-1 text-sm text-pulse-silver">Toxic Engagement Ratio</p>
          </motion.div>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="rounded-xl border border-pulse-border bg-pulse-elevated/50 p-4"
          >
            <p className="text-xs text-pulse-gray">Participation Trend</p>
            <p className="mt-1 text-lg font-semibold text-pulse-white">↑ 8.4% this week</p>
            <p className="mt-1 text-xs text-pulse-silver">Peak on Saturday (92%)</p>
          </motion.div>
        </div>
      </GlassCard>
    </div>
  )
}
