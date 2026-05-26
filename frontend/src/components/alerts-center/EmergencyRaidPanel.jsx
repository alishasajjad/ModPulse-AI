import { motion } from 'framer-motion'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from 'recharts'
import { Shield, Swords } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { useModPulse } from '@/hooks/useModPulse'
import { raidTimeline as staticTimeline } from '@/data/alertsCenter'
import { theme } from '@/data/theme'

export function EmergencyRaidPanel() {
  const { alerts } = useModPulse()
  const data = alerts?.raidTimeline ?? staticTimeline

  return (
    <GlassCard className="border-danger/20">
      <SectionHeader
        title="Emergency Raid Alerts"
        subtitle="Live detection timeline & defense status"
        badge={<Swords className="h-4 w-4 text-danger" />}
        action={<StatusBadge variant="active" dot>Defense Active</StatusBadge>}
      />

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-center">
          <p className="text-2xl font-bold text-danger">98%</p>
          <p className="text-[10px] text-pulse-gray">Attack Intensity</p>
        </div>
        <div className="rounded-xl border border-success/25 bg-success/10 p-3 text-center">
          <p className="text-2xl font-bold text-success">87%</p>
          <p className="text-[10px] text-pulse-gray">Blocked Rate</p>
        </div>
        <div className="rounded-xl border border-reddit/25 bg-reddit-soft/30 p-3 text-center">
          <p className="text-2xl font-bold text-reddit">r/gaming</p>
          <p className="text-[10px] text-pulse-gray">Primary Target</p>
        </div>
      </div>

      <div className="mt-6 h-56">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <defs>
              <linearGradient id="raidInAlert" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ef4444" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="time" stroke={theme.chart.axis} fontSize={10} />
            <YAxis yAxisId="left" stroke={theme.chart.axis} fontSize={10} />
            <YAxis yAxisId="right" orientation="right" stroke={theme.chart.axis} fontSize={10} domain={[0, 100]} />
            <Tooltip content={<ChartTooltip />} />
            <Legend wrapperStyle={{ fontSize: 10 }} />
            <Area yAxisId="left" type="monotone" dataKey="incoming" name="Incoming" stroke="#ef4444" fill="url(#raidInAlert)" strokeWidth={2} />
            <Area yAxisId="left" type="monotone" dataKey="blocked" name="Blocked" stroke="#22c55e" fill="transparent" strokeWidth={2} strokeDasharray="4 4" />
            <Line yAxisId="right" type="monotone" dataKey="intensity" name="Intensity %" stroke={theme.colors.reddit} strokeWidth={2} dot />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-lg border border-success/20 bg-success/10 px-3 py-2 text-xs text-success">
        <Shield className="h-4 w-4" />
        Auto-defense engaged — 108 threats neutralized in last 10 minutes
      </div>
    </GlassCard>
  )
}
