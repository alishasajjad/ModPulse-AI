import { motion } from 'framer-motion'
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
import { GitBranch, Skull } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { useModPulse } from '@/hooks/useModPulse'
import {
  abusePatterns as staticPatterns,
  abuseTimeline as staticTimeline,
} from '@/data/threatDetection'
import { theme } from '@/data/theme'
import { TrendingDown, TrendingUp, Minus } from 'lucide-react'
import { cn } from '@/utils/cn'

const trendIcon = { up: TrendingUp, down: TrendingDown, stable: Minus }

export function AbusePatternRecognition() {
  const { threat } = useModPulse()
  const abusePatterns = threat?.abusePatterns?.length ? threat.abusePatterns : staticPatterns
  const abuseTimeline = threat?.abuseTimeline ?? staticTimeline

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <GlassCard>
        <SectionHeader
          title="Abuse Pattern Recognition"
          subtitle="Threat behavior classification"
          badge={<Skull className="h-4 w-4 text-danger" />}
        />
        <ul className="mt-4 space-y-2">
          {abusePatterns.map((p, i) => {
            const Trend = trendIcon[p.trend] ?? Minus
            return (
              <motion.li
                key={p.pattern}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between rounded-xl border border-pulse-border bg-pulse-elevated/40 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-pulse-white">{p.pattern}</p>
                  <p className="text-xs text-pulse-gray">{p.matches} matches</p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'flex items-center gap-0.5 text-xs',
                      p.trend === 'up' && 'text-danger',
                      p.trend === 'down' && 'text-success',
                      p.trend === 'stable' && 'text-pulse-gray',
                    )}
                  >
                    <Trend className="h-3 w-3" />
                    {p.trend}
                  </span>
                  <StatusBadge variant={p.severity} className="text-[10px]">
                    {p.severity}
                  </StatusBadge>
                </div>
              </motion.li>
            )
          })}
        </ul>
      </GlassCard>

      <GlassCard>
        <SectionHeader
          title="Toxicity Escalation Map"
          subtitle="Harassment & brigading trends"
          badge={<GitBranch className="h-4 w-4 text-reddit" />}
        />
        <div className="mt-4 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={abuseTimeline}>
              <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="time" stroke={theme.chart.axis} fontSize={10} />
              <YAxis stroke={theme.chart.axis} fontSize={10} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Area type="monotone" dataKey="harassment" name="Harassment" stroke="#ef4444" fill="#ef444420" strokeWidth={2} />
              <Area type="monotone" dataKey="brigading" name="Brigading" stroke={theme.colors.reddit} fill={`${theme.colors.reddit}20`} strokeWidth={2} />
              <Area type="monotone" dataKey="toxicity" name="Toxicity" stroke="#eab308" fill="#eab30820" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  )
}
