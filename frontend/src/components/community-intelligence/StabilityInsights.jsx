import { motion } from 'framer-motion'
import {
  Line,
  LineChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from 'recharts'
import { TrendingUp, Shield } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { useModPulse } from '@/hooks/useModPulse'
import { stabilityForecast as staticForecast } from '@/data/communityIntelligence'
import { ensureArray, ensureObject } from '@/utils/safeData'
import { theme } from '@/data/theme'

export function StabilityInsights() {
  const { community } = useModPulse()
  const stabilityForecast = ensureObject(community?.stabilityInsights, staticForecast)
  const {
    index = staticForecast.index,
    volatility = staticForecast.volatility,
    recovery = staticForecast.recovery,
    timeline = ensureArray(stabilityForecast.timeline, staticForecast.timeline),
    predictions = ensureArray(stabilityForecast.predictions, staticForecast.predictions),
  } = stabilityForecast

  return (
    <GlassCard className="border-success/10">
      <SectionHeader
        title="Community Stability Insights"
        subtitle="Forecasts, volatility & recovery indicators"
        badge={<Shield className="h-4 w-4 text-success" />}
      />

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-success/20 bg-success/10 p-4 text-center">
          <p className="text-3xl font-bold text-success">{index}%</p>
          <p className="text-xs text-pulse-gray">Stability Index</p>
        </div>
        <div className="rounded-xl border border-warning/20 bg-warning/10 p-4 text-center">
          <p className="text-3xl font-bold text-warning">{volatility}%</p>
          <p className="text-xs text-pulse-gray">Volatility</p>
        </div>
        <div className="rounded-xl border border-violet-500/20 bg-violet-500/10 p-4 text-center">
          {recovery && (
            <>
              <TrendingUp className="mx-auto h-6 w-6 text-violet-400" />
              <p className="mt-1 text-sm font-semibold text-violet-400">Recovery Detected</p>
            </>
          )}
        </div>
      </div>

      <div className="mt-6 h-52">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={timeline}>
            <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="day" stroke={theme.chart.axis} fontSize={11} />
            <YAxis stroke={theme.chart.axis} fontSize={11} />
            <Tooltip content={<ChartTooltip />} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Line type="monotone" dataKey="stability" name="Stability" stroke="#22c55e" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="volatility" name="Volatility" stroke="#8b5cf6" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {predictions.map((p, i) => (
          <motion.div
            key={p.label}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.08 }}
            className="rounded-lg border border-pulse-border bg-pulse-elevated/40 p-3"
          >
            <p className="text-xs text-pulse-silver">{p.label}</p>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-lg font-bold text-reddit">{p.probability}%</span>
              <StatusBadge variant={p.severity} className="text-[10px]">{p.severity}</StatusBadge>
            </div>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  )
}
