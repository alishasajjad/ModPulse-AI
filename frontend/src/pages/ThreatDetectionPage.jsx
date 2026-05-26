import { motion, AnimatePresence } from 'framer-motion'
import { useModPulse } from '@/hooks/useModPulse'
import { MetricCard } from '@/components/dashboard/MetricCard'
import { threatMetrics } from '@/data/threatDetection'
import {
  ThreatHero,
  LiveThreatFeed,
  RaidDetectionEngine,
  SuspiciousActivityPanel,
  CoordinatedSpamSection,
  AbusePatternRecognition,
  ThreatRadarPanel,
  HighRiskUsersTable,
  CommunityStabilityMonitor,
  ThreatMap,
  ThreatPageSkeleton,
} from '@/components/threat-detection'
import { ApiErrorBanner } from '@/components/ui/ApiErrorBanner'
import {
  RaidSimulatorPanel,
  ThreatTimelineReplay,
  EmergencyLockdownPanel,
  ReputationPanel,
} from '@/components/os'
import { useState, useEffect } from 'react'
import { osApi } from '@/services/api/osApi'
import { subscribeSocket } from '@/services/socketService'

export function ThreatDetectionPage() {
  const { threat, loading, errors, refetch } = useModPulse()
  const [simId, setSimId] = useState(null)
  const isLoading = loading.threat && !threat

  useEffect(() => {
    osApi.getRaidStatus().then((res) => {
      if (res?.data?.active?.simulationId) setSimId(res.data.active.simulationId)
    }).catch(() => {})
    const unsubs = [
      subscribeSocket('raid:started', (p) => setSimId(p.simulationId)),
      subscribeSocket('raid:tick', (p) => p.simulationId && setSimId(p.simulationId)),
    ]
    return () => unsubs.forEach((u) => u())
  }, [])

  return (
    <AnimatePresence mode="wait">
      {isLoading ? (
        <motion.div key="skeleton" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <ThreatPageSkeleton />
        </motion.div>
      ) : (
        <motion.div
          key="content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="space-y-6 pb-8 sm:space-y-8"
        >
          <ThreatHero />
          <ApiErrorBanner message={errors.threat} onRetry={refetch.threat} />

          <div className="grid gap-6 xl:grid-cols-2">
            <RaidSimulatorPanel />
            <EmergencyLockdownPanel />
          </div>
          <div className="grid gap-6 xl:grid-cols-2">
            <ThreatTimelineReplay incidentId={simId} type="simulation" />
            <ReputationPanel />
          </div>

          <section>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-pulse-gray">
              Threat Intelligence Metrics
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {(threat?.metrics ?? threatMetrics).map((metric, i) => (
                <MetricCard
                  key={metric.id}
                  label={metric.label}
                  value={metric.value}
                  suffix={metric.suffix ?? ''}
                  change={metric.change}
                  trend={metric.trend}
                  status={metric.status}
                  icon={metric.icon}
                  sparkline={metric.sparkline}
                  delay={i * 0.04}
                  invertTrend={metric.invertTrend}
                />
              ))}
            </div>
          </section>

          <div className="grid gap-6 xl:grid-cols-3">
            <div className="space-y-6 xl:col-span-2">
              <RaidDetectionEngine />
              <SuspiciousActivityPanel />
              <CoordinatedSpamSection />
              <AbusePatternRecognition />
              <div className="grid gap-6 lg:grid-cols-2">
                <ThreatRadarPanel />
                <ThreatMap />
              </div>
            </div>
            <LiveThreatFeed />
          </div>

          <CommunityStabilityMonitor />
          <HighRiskUsersTable />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
