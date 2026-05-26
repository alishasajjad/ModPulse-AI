import { motion } from 'framer-motion'
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts'
import { GitCompare } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { useModPulse } from '@/hooks/useModPulse'
import {
  comparativeInsights as staticInsights,
  comparativeRadar as staticRadar,
} from '@/data/analyticsCenter'
import { theme } from '@/data/theme'
import { cn } from '@/utils/cn'

export function ComparativeInsightsPanel() {
  const { analytics } = useModPulse()
  const comparativeInsights = analytics?.comparativeInsights ?? staticInsights
  const comparativeRadar = analytics?.comparativeRadar ?? staticRadar

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <GlassCard glow>
        <SectionHeader
          title="Comparative Insights"
          subtitle="This week vs last week"
          badge={<GitCompare className="h-4 w-4 text-info" />}
        />
        <ul className="mt-4 space-y-3">
          {comparativeInsights.map((item, i) => (
            <motion.li
              key={item.metric}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className="rounded-xl border border-pulse-border bg-pulse-elevated/40 p-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-pulse-white">{item.metric}</p>
                <span
                  className={cn(
                    'text-sm font-bold',
                    item.change > 0 && item.metric.includes('Toxicity') ? 'text-success' :
                    item.change < 0 && item.metric.includes('Time') ? 'text-success' :
                    item.change > 0 ? 'text-success' : 'text-danger',
                  )}
                >
                  {item.change > 0 ? '+' : ''}{item.change}%
                </span>
              </div>
              <div className="mt-2 flex justify-between text-xs text-pulse-gray">
                <span>This week: <strong className="text-pulse-silver">{item.thisWeek}</strong></span>
                <span>Last week: {item.lastWeek}</span>
              </div>
            </motion.li>
          ))}
        </ul>
      </GlassCard>

      <GlassCard>
        <SectionHeader
          title="Before vs After AI Improvements"
          subtitle="Platform-wide capability radar"
        />
        <div className="mx-auto mt-4 h-72 max-w-md">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={comparativeRadar}>
              <PolarGrid stroke={theme.chart.grid} />
              <PolarAngleAxis dataKey="subject" tick={{ fill: theme.chart.axis, fontSize: 10 }} />
              <Radar name="Before" dataKey="before" stroke="#6b7280" fill="#6b7280" fillOpacity={0.2} />
              <Radar name="After" dataKey="after" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.35} animationDuration={1000} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-center text-xs text-success">
          +18% average improvement across all metrics post PulseGuard v3
        </p>
      </GlassCard>
    </div>
  )
}
