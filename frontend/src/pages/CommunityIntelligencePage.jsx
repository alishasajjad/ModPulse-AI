import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useModPulse } from '@/hooks/useModPulse'
import { MetricCard } from '@/components/dashboard/MetricCard'
import { intelligenceMetrics } from '@/data/communityIntelligence'
import {
  IntelligenceHero,
  LiveMoodFeed,
  CommunityMoodDetection,
  SentimentTracking,
  HeatedDiscussionPanel,
  EngagementQuality,
  BehaviorAnalytics,
  StabilityInsights,
  TopCommunityInsights,
  SentimentHeatmap,
  ParticipationFlow,
  IntelligencePageSkeleton,
} from '@/components/community-intelligence'
import { ApiErrorBanner } from '@/components/ui/ApiErrorBanner'

export function CommunityIntelligencePage() {
  const { community, loading, errors, refetch } = useModPulse()
  const [loadTimedOut, setLoadTimedOut] = useState(false)

  useEffect(() => {
    if (!loading.community) {
      setLoadTimedOut(false)
      return undefined
    }
    const t = setTimeout(() => setLoadTimedOut(true), 12000)
    return () => clearTimeout(t)
  }, [loading.community])

  const isLoading = loading.community && community === null && !loadTimedOut

  return (
    <AnimatePresence mode="wait">
      {isLoading ? (
        <motion.div key="skeleton" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <IntelligencePageSkeleton />
        </motion.div>
      ) : (
        <motion.div
          key="content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="space-y-6 pb-8 sm:space-y-8"
        >
          <IntelligenceHero />
          <ApiErrorBanner message={errors.community} onRetry={refetch.community} />

          <section>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-pulse-gray">
              Intelligence Metrics
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {(community?.metrics ?? intelligenceMetrics).map((metric, i) => (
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
              <CommunityMoodDetection />
              <SentimentTracking />
              <HeatedDiscussionPanel />
              <EngagementQuality />
              <BehaviorAnalytics />
              <div className="grid gap-6 lg:grid-cols-2">
                <SentimentHeatmap />
                <ParticipationFlow />
              </div>
            </div>
            <LiveMoodFeed />
          </div>

          <StabilityInsights />
          <TopCommunityInsights />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
