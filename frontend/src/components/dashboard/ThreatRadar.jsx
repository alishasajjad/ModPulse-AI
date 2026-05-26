import { motion } from 'framer-motion'
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useModPulse } from '@/hooks/useModPulse'
import { threatRadarData, threatIncidents } from '@/data/commandCenter'
import { theme } from '@/data/theme'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'

export function ThreatRadar() {
  const { dashboard } = useModPulse()
  const radarData = dashboard?.threatRadar ?? threatRadarData
  const incidents = threatIncidents

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <GlassCard>
        <SectionHeader
          title="Threat Detection Radar"
          subtitle="Multi-vector risk assessment"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-4 h-72"
        >
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData}>
              <PolarGrid stroke={theme.chart.grid} />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fill: theme.chart.axis, fontSize: 10 }}
              />
              <Radar
                name="Risk Level"
                dataKey="value"
                stroke={theme.colors.reddit}
                fill={theme.colors.reddit}
                fillOpacity={0.35}
                animationDuration={1200}
              />
              <Tooltip content={<ChartTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Active Threat Vectors" subtitle="Live incident tracking" />
        <ul className="mt-4 space-y-3">
          {incidents.map((incident, i) => (
            <motion.li
              key={incident.id}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-xl border border-pulse-border bg-pulse-elevated/50 p-4 transition-all hover:border-reddit/25"
            >
              <div className="flex items-center justify-between">
                <p className="font-medium text-pulse-white">{incident.type}</p>
                <StatusBadge variant={incident.status} dot>
                  {incident.risk}% risk
                </StatusBadge>
              </div>
              <p className="mt-1 text-sm text-reddit">{incident.subreddit}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-pulse-muted">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${incident.risk}%` }}
                  transition={{ duration: 0.8, delay: i * 0.1 }}
                  className="h-full rounded-full gradient-reddit"
                />
              </div>
              <p className="mt-2 text-xs text-pulse-gray">
                {incident.accounts} accounts flagged
              </p>
            </motion.li>
          ))}
        </ul>
      </GlassCard>
    </div>
  )
}
