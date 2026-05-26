import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { useModPulse } from '@/hooks/useModPulse'
import {
  moodBreakdown as staticBreakdown,
  moodTimeline as staticTimeline,
} from '@/data/communityIntelligence'
import { ensureArray, ensureObject } from '@/utils/safeData'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { theme } from '@/data/theme'
import { cn } from '@/utils/cn'

function MoodRing({ label, value, color, delay }) {
  const circumference = 2 * Math.PI * 36
  const offset = circumference - (value / 100) * circumference

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className="flex flex-col items-center"
    >
      <div className="relative h-24 w-24">
        <svg className="-rotate-90" width="96" height="96" viewBox="0 0 96 96">
          <circle cx="48" cy="48" r="36" fill="none" stroke="#1f1f1f" strokeWidth="6" />
          <motion.circle
            cx="48"
            cy="48"
            r="36"
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, delay }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-bold text-pulse-white">{value}%</span>
        </div>
      </div>
      <p className="mt-2 text-xs font-medium text-pulse-silver">{label}</p>
    </motion.div>
  )
}

export function CommunityMoodDetection() {
  const { community } = useModPulse()
  const moodBreakdown = ensureObject(community?.moodBreakdown, staticBreakdown)
  const moodTimeline = ensureArray(community?.moodTimeline, staticTimeline)

  return (
    <GlassCard className="border-violet-500/10">
      <SectionHeader
        title="Community Mood Detection"
        subtitle="Emotional state breakdown & fluctuation timeline"
      />

      <div className="mt-6 flex flex-wrap justify-center gap-8 sm:justify-around">
        <MoodRing label="Positive" value={moodBreakdown.positive} color="#22c55e" delay={0} />
        <MoodRing label="Neutral" value={moodBreakdown.neutral} color="#8b5cf6" delay={0.15} />
        <MoodRing label="Toxic" value={moodBreakdown.toxic} color="#ef4444" delay={0.3} />
      </div>

      <div className="mt-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-pulse-gray">
          Mood Fluctuation Timeline
        </p>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={moodTimeline}>
              <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="hour" stroke={theme.chart.axis} fontSize={10} />
              <YAxis stroke={theme.chart.axis} fontSize={10} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Area type="monotone" dataKey="positive" name="Positive" stackId="1" stroke="#22c55e" fill="#22c55e40" />
              <Area type="monotone" dataKey="neutral" name="Neutral" stackId="1" stroke="#8b5cf6" fill="#8b5cf640" />
              <Area type="monotone" dataKey="toxic" name="Toxic" stackId="1" stroke="#ef4444" fill="#ef444440" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-4 flex justify-center gap-4 text-[10px]">
        {[
          { label: 'Calm', color: 'bg-success' },
          { label: 'Mixed', color: 'bg-violet-500' },
          { label: 'Heated', color: 'bg-reddit' },
        ].map((m) => (
          <span key={m.label} className="flex items-center gap-1 text-pulse-gray">
            <span className={cn('h-2 w-2 rounded-full', m.color)} />
            {m.label}
          </span>
        ))}
      </div>
    </GlassCard>
  )
}
