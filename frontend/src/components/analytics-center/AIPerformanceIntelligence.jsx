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
import { Brain } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { useModPulse } from '@/hooks/useModPulse'
import {
  aiPerformance as staticPerformance,
  modelConfidence as staticConfidence,
} from '@/data/analyticsCenter'
import { theme } from '@/data/theme'

export function AIPerformanceIntelligence() {
  const { analytics } = useModPulse()
  const aiPerformance = analytics?.aiPerformance ?? staticPerformance
  const modelConfidence = analytics?.modelConfidence ?? staticConfidence

  return (
    <GlassCard className="border-info/10">
      <SectionHeader
        title="AI Performance Intelligence"
        subtitle="Accuracy, error rates & model confidence"
        badge={<Brain className="h-4 w-4 text-info" />}
      />

      <div className="mt-4 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={aiPerformance}>
                <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="week" stroke={theme.chart.axis} fontSize={11} />
                <YAxis yAxisId="left" stroke={theme.chart.axis} fontSize={11} domain={[94, 100]} />
                <YAxis yAxisId="right" orientation="right" stroke={theme.chart.axis} fontSize={11} />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Area yAxisId="left" type="monotone" dataKey="accuracy" name="Accuracy %" stroke="#3b82f6" fill="#3b82f630" strokeWidth={2} />
                <Line yAxisId="right" type="monotone" dataKey="falsePos" name="False +" stroke="#eab308" strokeWidth={2} dot={false} />
                <Line yAxisId="right" type="monotone" dataKey="falseNeg" name="False -" stroke="#ef4444" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-pulse-gray">
            Confidence Distribution
          </p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={modelConfidence}>
                <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="range" stroke={theme.chart.axis} fontSize={9} />
                <YAxis stroke={theme.chart.axis} fontSize={10} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="count" name="Decisions %" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        {[
          { label: 'Prediction Accuracy', value: '96.2%', color: 'text-info' },
          { label: 'Decision Effectiveness', value: '94.8%', color: 'text-success' },
          { label: 'Human Agreement Rate', value: '91.4%', color: 'text-reddit' },
        ].map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="rounded-xl border border-pulse-border bg-pulse-elevated/40 p-3 text-center"
          >
            <p className={`text-xl font-bold ${kpi.color}`}>{kpi.value}</p>
            <p className="text-[10px] text-pulse-gray">{kpi.label}</p>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  )
}
