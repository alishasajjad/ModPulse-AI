import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useModPulse } from '@/hooks/useModPulse'
import { analyticsMetrics } from '@/data/analyticsCenter'
import {
  AnalyticsHero,
  AnalyticsMetricCard,
  ModerationOverview,
  ToxicityTrendPanel,
  AIPerformanceIntelligence,
  CommunityGrowthAnalytics,
  ModeratorPerformancePanel,
  SystemPerformanceAnalytics,
  ComparativeInsightsPanel,
  AnalyticsPageSkeleton,
} from '@/components/analytics-center'
import { ApiErrorBanner } from '@/components/ui/ApiErrorBanner'
import { AccuracyDashboard, LiveHeatmapPanel } from '@/components/os'

function AnalyticsPageContent() {
  const { analytics, loading, errors, refetch } = useModPulse()
  const [loadTimedOut, setLoadTimedOut] = useState(false)

  useEffect(() => {
    if (!loading.analytics) {
      setLoadTimedOut(false)
      return undefined
    }
    const t = setTimeout(() => setLoadTimedOut(true), 12000)
    return () => clearTimeout(t)
  }, [loading.analytics])

  const isLoading = loading.analytics && analytics === null && !loadTimedOut

  return (
    <AnimatePresence mode="wait">
      {isLoading ? (
        <motion.div key="skeleton" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <AnalyticsPageSkeleton />
        </motion.div>
      ) : (
        <motion.div
          key="content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="space-y-6 pb-8 sm:space-y-8"
        >
          <AnalyticsHero />
          <ApiErrorBanner message={errors.analytics} onRetry={refetch.analytics} />

          <section>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-pulse-gray">
              Key Performance Indicators
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {(analytics?.metrics ?? analyticsMetrics).map((metric, i) => (
                <AnalyticsMetricCard
                  key={metric.id}
                  label={metric.label}
                  value={metric.value}
                  suffix={metric.suffix ?? ''}
                  change={metric.change}
                  trend={metric.trend}
                  status={metric.status}
                  accent={metric.accent}
                  icon={metric.icon}
                  sparkline={metric.sparkline}
                  delay={i * 0.04}
                />
              ))}
            </div>
          </section>

          <div className="grid gap-6 xl:grid-cols-2">
            <LiveHeatmapPanel />
            <AccuracyDashboard />
          </div>
          <ModerationOverview />
          <ToxicityTrendPanel />
          <AIPerformanceIntelligence />
          <CommunityGrowthAnalytics />
          <ModeratorPerformancePanel />
          <SystemPerformanceAnalytics />
          <ComparativeInsightsPanel />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function AnalyticsPage() {
  return <AnalyticsPageContent />
}
