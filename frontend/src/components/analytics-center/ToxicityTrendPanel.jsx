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
import {
  toxicityTrend as staticTrend,
  toxicityByCommunity as staticByCommunity,
} from '@/data/analyticsCenter'
import { theme } from '@/data/theme'

export function ToxicityTrendPanel() {
  const { analytics } = useModPulse()
  const toxicityTrend = analytics?.toxicityTrend ?? staticTrend
  const toxicityByCommunity = analytics?.toxicityByCommunity ?? staticByCommunity

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <GlassCard>
        <SectionHeader
          title="Toxicity Trend Analysis"
          subtitle="Before vs after moderation impact"
        />
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={toxicityTrend}>
              <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" stroke={theme.chart.axis} fontSize={11} />
              <YAxis stroke={theme.chart.axis} fontSize={11} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="toxicity" name="Raw Toxicity %" stroke="#ef4444" strokeWidth={2} dot />
              <Line type="monotone" dataKey="afterMod" name="After Moderation %" stroke="#22c55e" strokeWidth={2} dot />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-center text-xs text-success">
          ▼ 39% toxicity reduction over 7 weeks
        </p>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Community Comparison" subtitle="Toxicity by subreddit" />
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={toxicityByCommunity} layout="vertical">
              <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" stroke={theme.chart.axis} fontSize={10} />
              <YAxis type="category" dataKey="community" stroke={theme.chart.axis} fontSize={10} width={90} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Bar dataKey="before" name="Before" fill="#ef4444" radius={[0, 4, 4, 0]} />
              <Bar dataKey="after" name="After Mod" fill="#22c55e" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  )
}
