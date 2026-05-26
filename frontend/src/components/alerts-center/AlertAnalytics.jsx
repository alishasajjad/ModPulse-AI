import { motion } from 'framer-motion'
import {
  Bar,
  BarChart,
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
import { useModPulse } from '@/hooks/useModPulse'
import {
  alertTimeline as staticTimeline,
  incidentFlow as staticFlow,
  riskHeatmap as staticHeatmap,
} from '@/data/alertsCenter'
import { theme } from '@/data/theme'
import { cn } from '@/utils/cn'

export function AlertAnalytics() {
  const { alerts } = useModPulse()
  const alertTimeline = alerts?.overview?.data?.alertTimeline ?? staticTimeline
  const incidentFlow = alerts?.overview?.data?.incidentFlow ?? staticFlow
  const riskHeatmap = alerts?.overview?.data?.riskHeatmap ?? staticHeatmap

  return (
    <div className="space-y-6">
      <GlassCard>
        <SectionHeader title="Alert Timeline" subtitle="Incidents by severity — 24h" />
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={alertTimeline}>
              <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="hour" stroke={theme.chart.axis} fontSize={10} />
              <YAxis stroke={theme.chart.axis} fontSize={10} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Bar dataKey="critical" name="Critical" stackId="a" fill="#ef4444" radius={[0, 0, 0, 0]} />
              <Bar dataKey="high" name="High" stackId="a" fill="#ff4500" />
              <Bar dataKey="medium" name="Medium" stackId="a" fill="#eab308" />
              <Bar dataKey="low" name="Low" stackId="a" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard>
          <SectionHeader title="Incident Flow" subtitle="Alert lifecycle pipeline" />
          <div className="mt-6 space-y-3">
            {incidentFlow.map((stage, i) => {
              const max = incidentFlow[0].count
              const pct = (stage.count / max) * 100
              return (
                <motion.div
                  key={stage.stage}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <div className="flex justify-between text-xs">
                    <span className="text-pulse-silver">{stage.stage}</span>
                    <span className="font-mono text-pulse-white">{stage.count}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-pulse-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, delay: i * 0.1 }}
                      className="h-full rounded-full gradient-reddit"
                    />
                  </div>
                  {i < incidentFlow.length - 1 && (
                    <div className="ml-4 h-3 w-px bg-pulse-border" />
                  )}
                </motion.div>
              )
            })}
          </div>
        </GlassCard>

        <GlassCard>
          <SectionHeader title="System-Wide Risk Heatmap" subtitle="Community threat density" />
          <div className="relative mt-4 aspect-[16/10] min-h-[200px] overflow-hidden rounded-xl border border-pulse-border bg-pulse-black/60">
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: 'linear-gradient(rgba(239,68,68,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(239,68,68,0.05) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            />
            {riskHeatmap.map((z, i) => (
              <motion.div
                key={z.zone}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="absolute"
                style={{ left: `${z.x}%`, top: `${z.y}%`, transform: 'translate(-50%, -50%)' }}
              >
                <div
                  className={cn(
                    'rounded-full border-2',
                    z.intensity >= 90 ? 'h-14 w-14 border-danger/60 bg-danger/25 animate-pulse shadow-[0_0_20px_rgba(239,68,68,0.4)]' :
                    z.intensity >= 70 ? 'h-10 w-10 border-reddit/50 bg-reddit-soft' :
                    'h-7 w-7 border-pulse-border bg-pulse-elevated/80',
                  )}
                />
                <p className="mt-1 whitespace-nowrap text-center text-[9px] text-pulse-silver">{z.zone}</p>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
