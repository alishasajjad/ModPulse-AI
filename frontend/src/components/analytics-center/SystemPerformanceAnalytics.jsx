import { motion } from 'framer-motion'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Server } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { useModPulse } from '@/hooks/useModPulse'
import {
  systemPerformance as staticPerformance,
  loadDistribution as staticLoad,
} from '@/data/analyticsCenter'
import { theme } from '@/data/theme'

export function SystemPerformanceAnalytics() {
  const { analytics } = useModPulse()
  const systemPerformance = analytics?.systemPerformance ?? staticPerformance
  const loadDistribution = analytics?.loadDistribution ?? staticLoad

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <GlassCard>
        <SectionHeader
          title="System Performance"
          subtitle="Latency & uptime monitoring"
          badge={<Server className="h-4 w-4 text-info" />}
        />
        <div className="mt-4 h-52">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={systemPerformance}>
              <defs>
                <linearGradient id="latGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="time" stroke={theme.chart.axis} fontSize={10} />
              <YAxis stroke={theme.chart.axis} fontSize={10} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="latency" name="Latency (ms)" stroke="#3b82f6" fill="url(#latGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-3 flex justify-center gap-6 text-center">
          <div>
            <p className="text-2xl font-bold text-success">99.97%</p>
            <p className="text-[10px] text-pulse-gray">Uptime</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-info">52ms</p>
            <p className="text-[10px] text-pulse-gray">Avg Latency</p>
          </div>
        </div>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Load Distribution" subtitle="By service component" />
        <div className="mt-4 h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={loadDistribution} layout="vertical">
              <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" stroke={theme.chart.axis} fontSize={10} />
              <YAxis type="category" dataKey="service" stroke={theme.chart.axis} fontSize={10} width={100} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="load" name="Load %" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  )
}
