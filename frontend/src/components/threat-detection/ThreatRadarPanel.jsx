import { motion } from 'framer-motion'
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { Radar as RadarIcon } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { useModPulse } from '@/hooks/useModPulse'
import { threatRadarData as staticRadar } from '@/data/threatDetection'
import { theme } from '@/data/theme'
import { cn } from '@/utils/cn'

export function ThreatRadarPanel() {
  const { threat } = useModPulse()
  const data = threat?.threatRadar ?? staticRadar

  return (
    <GlassCard glow className="border-danger/10">
      <SectionHeader
        title="Threat Radar Analytics"
        subtitle="Multi-vector risk assessment"
        badge={<RadarIcon className="h-4 w-4 text-danger" />}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto mt-4 h-80 max-w-lg"
      >
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data}>
            <PolarGrid stroke={theme.chart.grid} />
            <PolarAngleAxis dataKey="subject" tick={{ fill: theme.chart.axis, fontSize: 10 }} />
            <Radar
              name="Risk"
              dataKey="value"
              stroke="#ef4444"
              fill="#ef4444"
              fillOpacity={0.3}
              animationDuration={1200}
            />
            <Tooltip content={<ChartTooltip />} />
          </RadarChart>
        </ResponsiveContainer>
      </motion.div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {data.map((d) => (
          <div
            key={d.subject}
            className="rounded-lg border border-pulse-border bg-pulse-elevated/40 px-2 py-2 text-center"
          >
            <p className="truncate text-[10px] text-pulse-gray">{d.subject}</p>
            <p className={cn('text-sm font-bold', d.value >= 75 ? 'text-danger' : 'text-reddit')}>
              {d.value}%
            </p>
          </div>
        ))}
      </div>
    </GlassCard>
  )
}
