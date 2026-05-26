import { motion, AnimatePresence } from 'framer-motion'
import { useModPulse } from '@/hooks/useModPulse'
import { alertMetrics } from '@/data/alertsCenter'
import {
  AlertsHero,
  AlertMetricCard,
  LiveAlertFeed,
  EmergencyRaidPanel,
  HighRiskUserAlerts,
  SpamSurgeMonitoring,
  AIAlertIntelligence,
  CommunityEmergencyOverview,
  AlertAnalytics,
  AlertsPageSkeleton,
} from '@/components/alerts-center'
import { ApiErrorBanner } from '@/components/ui/ApiErrorBanner'

export function AlertsPage() {
  const { alerts, loading, errors, refetch } = useModPulse()
  const isLoading = loading.alerts && !alerts

  return (
    <AnimatePresence mode="wait">
      {isLoading ? (
        <motion.div key="skeleton" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <AlertsPageSkeleton />
        </motion.div>
      ) : (
        <motion.div
          key="content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="space-y-6 pb-8 sm:space-y-8"
        >
          <AlertsHero />
          <ApiErrorBanner message={errors.alerts} onRetry={refetch.alerts} />

          <section>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-pulse-gray">
              Alert Metrics
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {(alerts?.metrics ?? alertMetrics).map((metric, i) => (
                <AlertMetricCard
                  key={metric.id}
                  label={metric.label}
                  value={metric.value}
                  change={metric.change}
                  trend={metric.trend}
                  status={metric.status}
                  severityColor={metric.severityColor}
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
              <EmergencyRaidPanel />
              <AIAlertIntelligence />
              <div className="grid gap-6 lg:grid-cols-2">
                <HighRiskUserAlerts />
                <SpamSurgeMonitoring />
              </div>
              <CommunityEmergencyOverview />
              <AlertAnalytics />
            </div>
            <LiveAlertFeed />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
