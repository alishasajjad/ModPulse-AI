import { motion } from 'framer-motion'
import { Clock, Target, Zap } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { useModPulse } from '@/hooks/useModPulse'
import { moderatorStats as staticStats } from '@/data/commandCenter'

export function ModeratorPerformance() {
  const { dashboard } = useModPulse()
  const data = dashboard?.moderatorStats ?? staticStats

  return (
    <GlassCard>
      <SectionHeader
        title="Moderator Performance Overview"
        subtitle="Team efficiency & workload distribution"
      />

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {data.map((mod, i) => (
          <motion.div
            key={mod.name}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="rounded-xl border border-pulse-border bg-pulse-elevated/40 p-4 transition-all hover:border-reddit/20"
          >
            <p className="font-medium text-pulse-white">{mod.name}</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-reddit" />
                <div>
                  <p className="text-lg font-bold text-pulse-white">{mod.actions}</p>
                  <p className="text-[10px] text-pulse-gray">Actions</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-info" />
                <div>
                  <p className="text-lg font-bold text-pulse-white">{mod.responseTime}</p>
                  <p className="text-[10px] text-pulse-gray">Response</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-success" />
                <div>
                  <p className="text-lg font-bold text-success">{mod.efficiency}%</p>
                  <p className="text-[10px] text-pulse-gray">Efficiency</p>
                </div>
              </div>
              <div>
                <p className="text-[10px] text-pulse-gray mb-1">Workload</p>
                <div className="h-2 overflow-hidden rounded-full bg-pulse-muted">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${mod.workload}%` }}
                    transition={{ duration: 0.6, delay: i * 0.1 }}
                    className={`h-full rounded-full ${
                      mod.workload > 85 ? 'bg-danger' : mod.workload > 70 ? 'bg-warning' : 'gradient-reddit'
                    }`}
                  />
                </div>
                <p className="mt-0.5 text-xs text-pulse-silver">{mod.workload}%</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  )
}
