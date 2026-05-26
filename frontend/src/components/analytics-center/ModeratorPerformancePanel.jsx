import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { useModPulse } from '@/hooks/useModPulse'
import {
  moderatorPerformance as staticPerformance,
  workloadHeatmap as staticHeatmap,
} from '@/data/analyticsCenter'
import { cn } from '@/utils/cn'

const heatHours = ['h6', 'h12', 'h18', 'h24']
const heatLabels = ['6am', '12pm', '6pm', '12am']

function heatColor(v) {
  if (v >= 80) return 'bg-reddit/80'
  if (v >= 60) return 'bg-reddit/50'
  if (v >= 40) return 'bg-info/40'
  return 'bg-pulse-muted'
}

export function ModeratorPerformancePanel() {
  const { analytics } = useModPulse()
  const moderatorPerformance = analytics?.moderatorPerformance ?? staticPerformance
  const workloadHeatmap = analytics?.workloadHeatmap ?? staticHeatmap

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <GlassCard padding="none">
        <div className="p-6 pb-0">
          <SectionHeader title="Moderator Performance" subtitle="Efficiency ranking & response times" />
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="border-y border-pulse-border bg-pulse-elevated/50 text-xs uppercase text-pulse-gray">
                <th className="px-6 py-3 text-left">Moderator</th>
                <th className="px-4 py-3 text-left">Actions</th>
                <th className="px-4 py-3 text-left">Response</th>
                <th className="px-6 py-3 text-left">Efficiency</th>
              </tr>
            </thead>
            <tbody>
              {moderatorPerformance.map((mod, i) => (
                <motion.tr
                  key={mod.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b border-pulse-border/50 hover:bg-pulse-elevated/30"
                >
                  <td className="px-6 py-3 font-medium text-reddit">{mod.name}</td>
                  <td className="px-4 py-3 text-pulse-white">{mod.actions.toLocaleString()}</td>
                  <td className="px-4 py-3 text-pulse-silver">{mod.responseMin}m</td>
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-pulse-muted">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-info to-success"
                          style={{ width: `${mod.efficiency}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-success">{mod.efficiency}%</span>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Workload Heatmap" subtitle="Activity by day & time" />
        <div className="mt-4 overflow-x-auto">
          <div className="min-w-[280px]">
            <div className="mb-1 grid grid-cols-5 gap-1 text-center text-[10px] text-pulse-gray">
              <div />
              {heatLabels.map((h) => (
                <div key={h}>{h}</div>
              ))}
            </div>
            {workloadHeatmap.map((row) => (
              <div key={row.day} className="mb-1 grid grid-cols-5 gap-1">
                <div className="flex items-center justify-end pr-2 text-xs text-pulse-gray">{row.day}</div>
                {heatHours.map((h) => (
                  <div
                    key={h}
                    className={cn('aspect-square min-h-[28px] rounded-md', heatColor(row[h]))}
                    title={`${row.day} ${h}: ${row[h]}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </GlassCard>
    </div>
  )
}
