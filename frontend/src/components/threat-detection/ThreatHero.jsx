import { motion } from 'framer-motion'
import { Radar, Shield, ShieldCheck, Target } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { StatusBadge } from '@/components/ui/StatusBadge'

export function ThreatHero() {
  return (
    <GlassCard className="relative overflow-hidden border-danger/20" padding="lg" glow>
      <div className="absolute inset-0 bg-gradient-to-br from-danger/5 via-transparent to-reddit/5" />
      <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-danger/10 blur-3xl" />
      <div className="absolute -bottom-10 left-0 h-40 w-40 rounded-full bg-reddit/5 blur-2xl" />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge variant="active" dot>Live Defense</StatusBadge>
            <StatusBadge variant="success" dot>12 Communities Protected</StatusBadge>
            <StatusBadge variant="critical" dot>Severity: Elevated</StatusBadge>
          </div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              <span className="text-gradient-reddit">Threat Detection</span>
              <span className="text-pulse-white"> Center</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-pulse-silver sm:text-base">
              AI-powered community defense against raids, coordinated spam, and abuse campaigns.
              Monitoring <span className="font-semibold text-reddit">2.4M events/hr</span> across protected subreddits.
            </p>
          </motion.div>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-3 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3">
            <div className="relative">
              <Radar className="h-8 w-8 text-danger" />
              <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-danger opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-danger" />
              </span>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-danger">AI Threat Engine</p>
              <p className="text-sm font-semibold text-pulse-white">Scanning Active</p>
            </div>
          </div>

          <div className="rounded-xl border border-pulse-border bg-pulse-elevated/60 px-4 py-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-6 w-6 text-success" />
              <div>
                <p className="text-[10px] text-pulse-gray">Protected</p>
                <p className="text-2xl font-bold text-success">12</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-reddit/30 bg-reddit-soft/30 px-4 py-3">
            <div className="flex items-center gap-2">
              <Target className="h-6 w-6 text-reddit" />
              <div>
                <p className="text-[10px] text-pulse-gray">Active Incidents</p>
                <p className="text-2xl font-bold text-reddit">23</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-pulse-border px-4 py-3">
            <Shield className="h-6 w-6 text-reddit" />
            <span className="text-xs font-medium text-pulse-silver">Defense posture: ACTIVE</span>
          </div>
        </div>
      </div>
    </GlassCard>
  )
}
