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
import { Lightbulb, ThumbsUp } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { useModPulse } from '@/hooks/useModPulse'
import {
  engagementQuality as staticQuality,
  engagementWeekly as staticWeekly,
} from '@/data/communityIntelligence'
import { ensureArray, ensureObject } from '@/utils/safeData'
import { theme } from '@/data/theme'

export function EngagementQuality() {
  const { community } = useModPulse()
  const engagementQuality = ensureObject(community?.engagementQuality, staticQuality)
  const engagementWeekly = ensureArray(engagementQuality.weekly, staticWeekly)
  const {
    healthy = staticQuality.healthy,
    toxic = staticQuality.toxic,
    constructive = staticQuality.constructive,
    participation = staticQuality.participation,
    recommendations = staticQuality.recommendations,
  } = engagementQuality

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <GlassCard>
        <SectionHeader
          title="Engagement Quality Intelligence"
          subtitle="Healthy vs toxic interaction analysis"
          badge={<ThumbsUp className="h-4 w-4 text-success" />}
        />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Healthy', value: healthy, color: 'text-success' },
            { label: 'Toxic', value: toxic, color: 'text-reddit' },
            { label: 'Constructive', value: constructive, color: 'text-violet-400' },
            { label: 'Participation', value: participation, color: 'text-pulse-white' },
          ].map((m, i) => (
            <motion.div
              key={m.label}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-xl border border-pulse-border bg-pulse-elevated/40 p-3 text-center"
            >
              <p className={`text-2xl font-bold ${m.color}`}>{m.value}%</p>
              <p className="text-[10px] text-pulse-gray">{m.label}</p>
            </motion.div>
          ))}
        </div>
        <div className="mt-6 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={engagementWeekly}>
              <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" stroke={theme.chart.axis} fontSize={10} />
              <YAxis stroke={theme.chart.axis} fontSize={10} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Bar dataKey="healthy" name="Healthy" fill="#22c55e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="toxic" name="Toxic" fill={theme.colors.reddit} radius={[4, 4, 0, 0]} />
              <Bar dataKey="constructive" name="Constructive" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      <GlassCard glow>
        <SectionHeader
          title="AI Engagement Recommendations"
          subtitle="Actions to improve community quality"
          badge={<Lightbulb className="h-4 w-4 text-reddit" />}
        />
        <ul className="mt-4 space-y-3">
          {recommendations.map((rec, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex gap-3 rounded-xl border border-violet-500/20 bg-violet-500/5 p-4"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-xs font-bold text-violet-400">
                {i + 1}
              </span>
              <p className="text-sm leading-relaxed text-pulse-silver">{rec}</p>
            </motion.li>
          ))}
        </ul>
      </GlassCard>
    </div>
  )
}
