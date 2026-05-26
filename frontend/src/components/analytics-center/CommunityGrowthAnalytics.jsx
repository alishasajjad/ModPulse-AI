import { motion } from 'framer-motion'
import {
  Area,
  AreaChart,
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
  communityGrowth as staticGrowth,
  engagementRatio as staticRatio,
  participationFunnel as staticFunnel,
} from '@/data/analyticsCenter'
import { theme } from '@/data/theme'
import { formatNumber } from '@/utils/formatters'

export function CommunityGrowthAnalytics() {
  const { analytics } = useModPulse()
  const communityGrowth = analytics?.communityGrowth ?? staticGrowth
  const engagementRatio = analytics?.engagementRatio ?? staticRatio
  const participationFunnel = analytics?.participationFunnel ?? staticFunnel
  const maxFunnel = participationFunnel[0].value

  return (
    <GlassCard>
      <SectionHeader
        title="Community Growth & Engagement"
        subtitle="Users, engagement quality & participation funnel"
      />

      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={communityGrowth}>
              <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" stroke={theme.chart.axis} fontSize={11} />
              <YAxis yAxisId="left" stroke={theme.chart.axis} fontSize={11} />
              <YAxis yAxisId="right" orientation="right" stroke={theme.chart.axis} fontSize={11} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Area yAxisId="left" type="monotone" dataKey="users" name="Active Users" stroke="#3b82f6" fill="#3b82f625" strokeWidth={2} />
              <Line yAxisId="right" type="monotone" dataKey="engagement" name="Engagement %" stroke="#22c55e" strokeWidth={2} dot />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={engagementRatio}>
              <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="week" stroke={theme.chart.axis} fontSize={11} />
              <YAxis stroke={theme.chart.axis} fontSize={11} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Bar dataKey="healthy" name="Healthy %" stackId="a" fill="#22c55e" />
              <Bar dataKey="toxic" name="Toxic %" stackId="a" fill={theme.colors.reddit} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <p className="mt-4 mb-2 text-xs font-semibold uppercase tracking-wider text-pulse-gray">
        Participation Funnel
      </p>
      <div className="space-y-2">
        {participationFunnel.map((stage, i) => (
          <motion.div
            key={stage.stage}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className="flex items-center gap-3"
          >
            <span className="w-24 shrink-0 text-right text-xs text-pulse-silver">{stage.stage}</span>
            <div className="flex-1">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(stage.value / maxFunnel) * 100}%` }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="flex h-8 items-center rounded-r-lg bg-gradient-to-r from-info/60 to-reddit/40 px-2"
                style={{ minWidth: '48px' }}
              >
                <span className="text-xs font-bold text-white">{formatNumber(stage.value)}</span>
              </motion.div>
            </div>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  )
}
