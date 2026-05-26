import { motion } from 'framer-motion'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { useModPulse } from '@/hooks/useModPulse'
import { ensureArray } from '@/utils/safeData'
import {
  dailyModeration as staticDaily,
  decisionBreakdown as staticBreakdown,
  peakActivity as staticPeak,
} from '@/data/analyticsCenter'
import { theme } from '@/data/theme'

export function ModerationOverview() {
  const { analytics } = useModPulse()
  const dailyModeration = ensureArray(analytics?.dailyModeration, staticDaily)
  const decisionBreakdown = ensureArray(analytics?.decisionBreakdown, staticBreakdown)
  const peakActivity = ensureArray(analytics?.peakActivity, staticPeak)
  const totalAuto = dailyModeration.reduce((s, d) => s + d.auto, 0)
  const totalManual = dailyModeration.reduce((s, d) => s + d.manual, 0)
  const autoPct = Math.round((totalAuto / (totalAuto + totalManual)) * 100)

  return (
    <GlassCard>
      <SectionHeader
        title="Moderation Analytics Overview"
        subtitle="Activity trends, decisions & automation ratio"
      />

      <div className="mt-4 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-pulse-gray">
            Daily Activity Trend
          </p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyModeration}>
                <defs>
                  <linearGradient id="autoGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="manualGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={theme.colors.reddit} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={theme.colors.reddit} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" stroke={theme.chart.axis} fontSize={11} />
                <YAxis stroke={theme.chart.axis} fontSize={11} />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="auto" name="Automated" stackId="1" stroke="#3b82f6" fill="url(#autoGrad)" />
                <Area type="monotone" dataKey="manual" name="Manual" stackId="1" stroke={theme.colors.reddit} fill="url(#manualGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-pulse-gray">
            Decision Breakdown
          </p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={decisionBreakdown} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" animationDuration={800}>
                  {decisionBreakdown.map((e) => (
                    <Cell key={e.name} fill={e.fill} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#141414', border: '1px solid #1f1f1f', borderRadius: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-pulse-gray">
            Peak Activity Times
          </p>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={peakActivity}>
                <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="hour" stroke={theme.chart.axis} fontSize={10} />
                <YAxis stroke={theme.chart.axis} fontSize={10} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="volume" name="Actions" fill={theme.colors.reddit} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col justify-center rounded-xl border border-info/20 bg-info/10 p-6"
        >
          <p className="text-sm text-pulse-silver">Automation vs Manual</p>
          <p className="mt-2 text-4xl font-bold text-info">{autoPct}%</p>
          <p className="text-sm text-pulse-gray">automated actions</p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-pulse-muted">
            <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-info to-reddit" />
          </div>
          <p className="mt-2 text-xs text-pulse-gray">{totalAuto.toLocaleString()} auto · {totalManual.toLocaleString()} manual</p>
        </motion.div>
      </div>
    </GlassCard>
  )
}
