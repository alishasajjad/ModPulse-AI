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
import { Activity, AlertTriangle, TrendingDown } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { useModPulse } from '@/hooks/useModPulse'
import { stabilityData as staticStability } from '@/data/threatDetection'
import { theme } from '@/data/theme'

export function CommunityStabilityMonitor() {
  const { threat } = useModPulse()
  const stabilityData = threat?.stability ?? staticStability
  const { index, volatility, toxicitySpike, timeline, predictions } = stabilityData

  return (
    <GlassCard>
      <SectionHeader
        title="Community Stability Monitor"
        subtitle="Risk timeline & AI future predictions"
      />

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="rounded-xl border border-pulse-border bg-pulse-elevated/40 p-4 text-center"
        >
          <Activity className="mx-auto h-6 w-6 text-reddit" />
          <p className="mt-2 text-3xl font-bold text-pulse-white">{index}</p>
          <p className="text-xs text-pulse-gray">Stability Index</p>
        </motion.div>
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.08 }}
          className="rounded-xl border border-warning/20 bg-warning/10 p-4 text-center"
        >
          <TrendingDown className="mx-auto h-6 w-6 text-warning" />
          <p className="mt-2 text-3xl font-bold text-warning">{volatility}%</p>
          <p className="text-xs text-pulse-gray">Engagement Volatility</p>
        </motion.div>
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.16 }}
          className="rounded-xl border border-danger/20 bg-danger/10 p-4 text-center"
        >
          {toxicitySpike && (
            <>
              <AlertTriangle className="mx-auto h-6 w-6 text-danger" />
              <p className="mt-2 text-sm font-bold text-danger">Spike Active</p>
              <p className="text-xs text-pulse-gray">Toxicity +280%</p>
            </>
          )}
        </motion.div>
      </div>

      <div className="mt-6 h-56">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={timeline}>
            <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="time" stroke={theme.chart.axis} fontSize={11} />
            <YAxis stroke={theme.chart.axis} fontSize={11} />
            <Tooltip content={<ChartTooltip />} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Line type="monotone" dataKey="stability" name="Stability" stroke="#22c55e" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="risk" name="Risk" stroke="#ef4444" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-pulse-gray">
          AI Future Risk Predictions
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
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
                <StatusBadge variant={p.severity} className="text-[10px]">
                  {p.severity}
                </StatusBadge>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </GlassCard>
  )
}
