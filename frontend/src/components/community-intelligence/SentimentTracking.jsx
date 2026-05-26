import { motion } from 'framer-motion'
import {
  Area,
  AreaChart,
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
import { sentimentHourly as staticHourly } from '@/data/communityIntelligence'
import { ensureArray } from '@/utils/safeData'
import { theme } from '@/data/theme'

export function SentimentTracking() {
  const { community } = useModPulse()
  const data = ensureArray(community?.sentimentHourly, staticHourly)

  return (
    <GlassCard>
      <SectionHeader
        title="Real-Time Sentiment Tracking"
        subtitle="Positive vs toxic discussion — 24h analysis"
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-6 h-72"
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <defs>
              <linearGradient id="posSent" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22c55e" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="toxSent" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={theme.colors.reddit} stopOpacity={0.35} />
                <stop offset="100%" stopColor={theme.colors.reddit} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="time" stroke={theme.chart.axis} fontSize={11} />
            <YAxis stroke={theme.chart.axis} fontSize={11} />
            <Tooltip content={<ChartTooltip />} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Area type="monotone" dataKey="positive" name="Positive" stroke="#22c55e" fill="url(#posSent)" strokeWidth={2} />
            <Area type="monotone" dataKey="toxic" name="Toxic" stroke={theme.colors.reddit} fill="url(#toxSent)" strokeWidth={2} />
            <Line type="monotone" dataKey="neutral" name="Neutral Vol." stroke="#8b5cf6" strokeWidth={2} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </motion.div>
    </GlassCard>
  )
}
