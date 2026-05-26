import { motion } from 'framer-motion'
import { Activity, Radio, Shield, Wifi } from 'lucide-react'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { GlassCard } from '@/components/ui/GlassCard'

export function CommandCenterHero({ live = false }) {
  return (
    <GlassCard className="relative overflow-hidden" padding="lg" glow>
      <div className="absolute inset-0 gradient-mesh opacity-60" />
      <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-reddit/10 blur-3xl" />
      <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-reddit/5 blur-2xl" />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-wrap items-center gap-3"
          >
            <StatusBadge variant={live ? 'active' : 'neutral'} dot>
              {live ? 'Live System' : 'Connecting…'}
            </StatusBadge>
            <StatusBadge variant="success" dot>
              12 Communities Monitored
            </StatusBadge>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h1 className="text-3xl font-bold tracking-tight text-pulse-white sm:text-4xl lg:text-5xl">
              <span className="text-gradient-reddit glow-reddit-text">ModPulse AI</span>
              <span className="block text-pulse-white sm:inline sm:ml-2">Command Center</span>
            </h1>
            <p className="mt-2 max-w-xl text-sm text-pulse-silver sm:text-base">
              Real-time AI moderation intelligence across your Reddit communities. Processing{' '}
              <span className="font-semibold text-reddit">847 items/min</span> with ensemble threat detection.
            </p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-wrap gap-3 lg:flex-col lg:items-end"
        >
          <div className="flex items-center gap-3 rounded-xl border border-reddit/25 bg-reddit-soft/40 px-4 py-3 backdrop-blur-sm">
            <div className="relative flex h-12 w-12 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-reddit/30" />
              <span className="relative flex h-10 w-10 items-center justify-center rounded-full gradient-reddit">
                <Radio className="h-5 w-5 text-white" />
              </span>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-reddit">AI Pulse</p>
              <p className="text-sm font-semibold text-pulse-white">Monitoring Active</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3">
            <Shield className="h-8 w-8 text-danger" />
            <div>
              <p className="text-xs text-pulse-gray">Active Threats</p>
              <p className="text-2xl font-bold text-danger">23</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-pulse-border bg-pulse-elevated/60 px-4 py-3">
            <Activity className="h-6 w-6 text-success" />
            <div>
              <p className="text-xs text-pulse-gray">Uptime</p>
              <p className="text-sm font-semibold text-success">99.97%</p>
            </div>
            <Wifi className="ml-2 h-4 w-4 text-success" />
          </div>
        </motion.div>
      </div>
    </GlassCard>
  )
}
