import { motion, AnimatePresence } from 'framer-motion'
import { useModPulse } from '@/hooks/useModPulse'
import { MetricCard } from '@/components/dashboard/MetricCard'
import { moderationMetrics } from '@/data/aiModeration'
import {
  ModerationHero,
  LiveModerationQueue,
  AIRecommendations,
  ToxicReplyChain,
  SpamDetection,
  RiskScoringEngine,
  AIDecisionEngine,
  RepeatOffendersTable,
  ModerationPageSkeleton,
} from '@/components/ai-moderation'
import { ApiErrorBanner } from '@/components/ui/ApiErrorBanner'
import { AppealsDashboard } from '@/components/os'

export function AIModerationPage() {
  const { moderation, loading, errors, refetch } = useModPulse()
  const isLoading = loading.moderation && !moderation

  return (
    <AnimatePresence mode="wait">
      {isLoading ? (
        <motion.div
          key="skeleton"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <ModerationPageSkeleton />
        </motion.div>
      ) : (
        <motion.div
          key="content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="space-y-6 pb-8 sm:space-y-8"
        >
          <ModerationHero />
          <ApiErrorBanner message={errors.moderation} onRetry={refetch.moderation} />

          <section>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-pulse-gray">
              Moderation Overview
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {(moderation?.metrics ?? moderationMetrics).map((metric, i) => (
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
              <AIDecisionEngine />
              <AIRecommendations />
              <ToxicReplyChain />
              <SpamDetection />
            </div>
            <LiveModerationQueue />
          </div>

          <RiskScoringEngine />
          <AppealsDashboard />
          <RepeatOffendersTable />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
