import { motion } from 'framer-motion'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { sentimentTimeline } from '@/data/commandCenter'
import { useModPulse } from '@/hooks/useModPulse'
import { theme } from '@/data/theme'

export function SentimentMonitoring() {
  const { dashboard } = useModPulse()
  const data =
    dashboard?.sentimentTimeline?.map((s) => ({
      hour: s.time,
      positive: s.positive,
      toxic: s.toxic,
      neutral: s.neutral,
    })) ?? sentimentTimeline

  return (
    <GlassCard>
      <SectionHeader
        title="Real-Time Sentiment Monitoring"
        subtitle="Community emotional trends — positive vs toxic"
      />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mt-6 h-64 sm:h-72"
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="posGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22c55e" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="toxGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={theme.colors.reddit} stopOpacity={0.4} />
                <stop offset="100%" stopColor={theme.colors.reddit} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="time" stroke={theme.chart.axis} fontSize={11} tickLine={false} />
            <YAxis stroke={theme.chart.axis} fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip content={<ChartTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 12, color: theme.chart.axis }}
              formatter={(value) => (
                <span className="text-pulse-silver capitalize">{value}</span>
              )}
            />
            <Area
              type="monotone"
              dataKey="positive"
              name="Positive"
              stroke="#22c55e"
              fill="url(#posGrad)"
              strokeWidth={2}
              animationDuration={1500}
            />
            <Area
              type="monotone"
              dataKey="toxic"
              name="Toxic"
              stroke={theme.colors.reddit}
              fill="url(#toxGrad)"
              strokeWidth={2}
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>
    </GlassCard>
  )
}
