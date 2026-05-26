import { motion } from 'framer-motion'
import { AlertOctagon, Bell, Radio, ShieldAlert } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useModPulse } from '@/hooks/useModPulse'
import { liveAlerts as staticAlerts } from '@/data/alertsCenter'

export function AlertsHero() {
  const { alerts } = useModPulse()
  const feed = alerts?.feed?.length ? alerts.feed : staticAlerts
  const activeCount = feed.filter((a) => !a.read).length
  const criticalCount = feed.filter((a) => a.severity === 'critical').length

  return (
    <GlassCard className="relative overflow-hidden border-danger/25" padding="lg" glow>
      <div className="absolute inset-0 bg-gradient-to-br from-danger/8 via-transparent to-reddit/5" />
      <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-danger/10 blur-3xl" />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge variant="critical" dot>System Alert Active</StatusBadge>
            <StatusBadge variant="active" dot>AI Monitoring Online</StatusBadge>
            <StatusBadge variant="high">Incident Tracking Live</StatusBadge>
          </div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              <span className="text-gradient-reddit glow-reddit-text">Alerts</span>
              <span className="text-pulse-white"> Center</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-pulse-silver sm:text-base">
              Emergency moderation & incident response command.{' '}
              <span className="font-semibold text-danger">{criticalCount} critical</span> incidents require immediate action.
            </p>
          </motion.div>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-3 rounded-xl border border-danger/35 bg-danger/15 px-4 py-3">
            <div className="relative">
              <Radio className="h-8 w-8 text-danger" />
              <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-danger opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-danger" />
              </span>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-danger">Emergency Engine</p>
              <p className="text-sm font-semibold text-pulse-white">Response Active</p>
            </div>
          </div>

          <div className="rounded-xl border border-reddit/30 bg-reddit-soft/30 px-4 py-3">
            <div className="flex items-center gap-2">
              <Bell className="h-6 w-6 text-reddit" />
              <div>
                <p className="text-[10px] text-pulse-gray">Active Alerts</p>
                <p className="text-2xl font-bold text-reddit">{activeCount + 89}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-3">
            <div className="flex items-center gap-2">
              <AlertOctagon className="h-6 w-6 text-danger" />
              <div>
                <p className="text-[10px] text-pulse-gray">Critical</p>
                <p className="text-2xl font-bold text-danger">{criticalCount + 7}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-pulse-border px-4 py-3">
            <ShieldAlert className="h-5 w-5 text-success" />
            <span className="text-xs font-medium text-pulse-silver">Defense: ENGAGED</span>
          </div>
        </div>
      </div>
    </GlassCard>
  )
}
