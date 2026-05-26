import { motion } from 'framer-motion'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Swords, TrendingUp, Shield } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { useModPulse } from '@/hooks/useModPulse'
import {
  raidTraffic as staticTraffic,
  raidHeatmap as staticHeatmap,
  raidFlowNodes as staticFlowNodes,
} from '@/data/threatDetection'
import { theme } from '@/data/theme'
import { cn } from '@/utils/cn'

export function RaidDetectionEngine() {
  const { threat, resolveRaidAction, triggerLockdownAction } = useModPulse()
  const raidTraffic = threat?.raidTraffic ?? staticTraffic
  const raidHeatmap = threat?.raidHeatmap ?? staticHeatmap
  const raidFlowNodes = threat?.raidFlowNodes ?? staticFlowNodes
  const activeRaid = threat?.raids?.data?.raids?.[0]

  return (
    <GlassCard className="relative overflow-hidden border-danger/10">
      <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-danger/5 blur-3xl" />
      <SectionHeader
        title="Raid Detection Engine"
        subtitle="Coordinated attack flow & traffic analysis"
        badge={<Swords className="h-4 w-4 text-danger" />}
        action={
          <div className="flex gap-2">
            {activeRaid?.raidId && (
              <button
                type="button"
                onClick={() => resolveRaidAction(activeRaid.raidId)}
                className="rounded-lg border border-success/30 bg-success/10 px-3 py-1.5 text-xs font-semibold text-success"
              >
                Resolve Raid
              </button>
            )}
            <button
              type="button"
              onClick={() => triggerLockdownAction(activeRaid?.subreddit || 'r/platform')}
              className="flex items-center gap-1 rounded-lg border border-danger/30 bg-danger/10 px-3 py-1.5 text-xs font-semibold text-danger"
            >
              <Shield className="h-3.5 w-3.5" /> Lockdown Sim
            </button>
          </div>
        }
      />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        {raidFlowNodes.map((node, i) => (
          <div key={node.id} className="flex items-center gap-2">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.15 }}
              className={cn(
                'rounded-xl border px-3 py-2 text-center text-xs font-medium',
                i === raidFlowNodes.length - 1
                  ? 'border-danger/40 bg-danger/15 text-danger'
                  : 'border-pulse-border bg-pulse-elevated/60 text-pulse-silver',
              )}
            >
              {node.label}
            </motion.div>
            {i < raidFlowNodes.length - 1 && (
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="hidden h-0.5 w-6 origin-left bg-gradient-to-r from-reddit to-danger sm:block"
              />
            )}
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-pulse-gray">
            <TrendingUp className="h-3.5 w-3.5 text-danger" />
            Incoming Raid Traffic
          </p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={raidTraffic}>
                <defs>
                  <linearGradient id="raidIn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={theme.chart.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" stroke={theme.chart.axis} fontSize={10} />
                <YAxis stroke={theme.chart.axis} fontSize={10} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="incoming" name="Incoming" stroke="#ef4444" fill="url(#raidIn)" strokeWidth={2} />
                <Area type="monotone" dataKey="blocked" name="Blocked" stroke="#22c55e" fill="transparent" strokeWidth={2} strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-pulse-gray">
            Activity Spike Heatmap
          </p>
          <div className="grid grid-cols-3 gap-2">
            {raidHeatmap.map((zone, i) => (
              <motion.div
                key={zone.zone}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.06 }}
                className={cn(
                  'rounded-lg border p-3 text-center transition-all hover:scale-105',
                  zone.intensity >= 90
                    ? 'border-danger/40 bg-danger/20 shadow-[0_0_16px_rgba(239,68,68,0.2)]'
                    : zone.intensity >= 70
                      ? 'border-reddit/30 bg-reddit-soft'
                      : 'border-pulse-border bg-pulse-elevated/40',
                )}
              >
                <p className="text-[10px] text-pulse-gray">{zone.zone}</p>
                <p className={cn('text-lg font-bold', zone.intensity >= 90 ? 'text-danger' : 'text-reddit')}>
                  {zone.intensity}%
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </GlassCard>
  )
}
