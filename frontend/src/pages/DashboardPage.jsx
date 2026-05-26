import { motion } from 'framer-motion'
import { useModPulse } from '@/hooks/useModPulse'
import { commandMetrics } from '@/data/commandCenter'
import {
  AIInsightsPanel,
  CommandCenterHero,
  EngagementAnalytics,
  LiveModerationFeed,
  MetricCard,
  ModeratorPerformance,
  SentimentMonitoring,
  ThreatRadar,
  ToxicCommentsTable,
  ToxicityHeatmap,
} from '@/components/dashboard'
import { ApiErrorBanner } from '@/components/ui/ApiErrorBanner'
import { DashboardPageSkeleton } from '@/components/dashboard/DashboardPageSkeleton'

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
}

export function DashboardPage() {
  const { dashboard, loading, errors, refetch, socketConnected } = useModPulse()
  const isLoading = loading.dashboard && !dashboard

  if (isLoading) return <DashboardPageSkeleton />

  const metrics = dashboard?.metrics ?? commandMetrics

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 pb-8 sm:space-y-8"
    >
      <CommandCenterHero live={socketConnected} />
      <ApiErrorBanner message={errors.dashboard} onRetry={refetch.dashboard} />

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-pulse-gray">
            Intelligence Metrics
          </h2>
          {socketConnected && (
            <span className="text-xs text-success">● Live</span>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric, i) => (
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
              delay={i * 0.05}
              invertTrend={metric.id === 'threats' || metric.id === 'suspicious'}
            />
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <SentimentMonitoring />
          <ToxicityHeatmap />
        </div>
        <LiveModerationFeed />
      </div>

      <ThreatRadar />
      <AIInsightsPanel />
      <ToxicCommentsTable />
      <ModeratorPerformance />
      <EngagementAnalytics />
    </motion.div>
  )
}
