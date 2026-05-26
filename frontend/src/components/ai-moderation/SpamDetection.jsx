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
import { Bot, Network, Copy } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { useModPulse } from '@/hooks/useModPulse'
import { spamCampaigns as staticCampaigns, spamTrendWeekly as staticTrend } from '@/data/aiModeration'
import { theme } from '@/data/theme'

export function SpamDetection() {
  const { threat } = useModPulse()
  const spamCampaigns = threat?.spamClusters?.length ? threat.spamClusters : staticCampaigns
  const spamTrendWeekly = threat?.spamPropagation?.length ? threat.spamPropagation : staticTrend

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <GlassCard>
        <SectionHeader
          title="Spam Detection Intelligence"
          subtitle="Coordinated campaigns & bot networks"
        />
        <ul className="mt-4 space-y-3">
          {spamCampaigns.map((campaign, i) => (
            <motion.li
              key={campaign.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-xl border border-pulse-border bg-pulse-elevated/40 p-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-pulse-white">{campaign.name}</p>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-pulse-gray">
                    <span className="flex items-center gap-1">
                      <Bot className="h-3.5 w-3.5 text-reddit" />
                      {campaign.accounts} accounts
                    </span>
                    <span className="flex items-center gap-1">
                      <Copy className="h-3.5 w-3.5 text-warning" />
                      {campaign.posts} duplicates
                    </span>
                    <span className="flex items-center gap-1">
                      <Network className="h-3.5 w-3.5 text-info" />
                      Network linked
                    </span>
                  </div>
                </div>
                <StatusBadge variant="high">{campaign.confidence}%</StatusBadge>
              </div>
              <div className="mt-3 h-8">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={campaign.trend.map((v, idx) => ({ i: idx, v }))}>
                    <Bar dataKey="v" fill={theme.colors.reddit} radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.li>
          ))}
        </ul>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Spam Trend" subtitle="Detected vs blocked — 7 days" />
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={spamTrendWeekly}>
              <defs>
                <linearGradient id="spamDet" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={theme.colors.reddit} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={theme.colors.reddit} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" stroke={theme.chart.axis} fontSize={11} />
              <YAxis stroke={theme.chart.axis} fontSize={11} />
              <Tooltip content={<ChartTooltip />} />
              <Area
                type="monotone"
                dataKey="detected"
                name="Detected"
                stroke={theme.colors.reddit}
                fill="url(#spamDet)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="blocked"
                name="Blocked"
                stroke="#22c55e"
                fill="transparent"
                strokeWidth={2}
                strokeDasharray="4 4"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  )
}
