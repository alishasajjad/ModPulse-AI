import { motion } from 'framer-motion'
import { Sparkles, Cpu, ListTodo, Lightbulb, BarChart3 } from 'lucide-react'
import { useModPulse } from '@/hooks/useModPulse'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { ApiErrorBanner } from '@/components/ui/ApiErrorBanner'
import { LiveModerationQueue, AIRecommendations } from '@/components/ai-moderation'
import { moderationQueue as staticQueue } from '@/data/aiModeration'
import { EmptyState } from '@/components/ui/EmptyState'
import { ModeratorCopilotChat } from '@/components/os'

function mapRecommendations(recs) {
  if (!recs?.length) return []
  return recs.map((r, i) => ({
    id: r.id ?? i,
    title: r.title ?? r.headline ?? 'Recommendation',
    body: r.body ?? r.description ?? r.message ?? '',
    risk: (r.risk ?? r.severity ?? 'medium').toLowerCase(),
    action: r.action ?? r.suggestedAction ?? 'Review',
  }))
}

export function CopilotPage() {
  const { copilot, loading, errors, refetch } = useModPulse()
  const isLoading = loading.copilot && !copilot

  if (isLoading) {
    return (
      <div className="space-y-6 pb-8 animate-pulse">
        <div className="h-48 rounded-2xl bg-pulse-elevated/50" />
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-96 rounded-2xl bg-pulse-elevated/50" />
          <div className="h-96 rounded-2xl bg-pulse-elevated/50" />
        </div>
      </div>
    )
  }

  const queueItems =
    copilot?.queue?.data?.queue ??
    copilot?.queue?.data?.items ??
    copilot?.queue?.data ??
    staticQueue
  const recommendations =
    mapRecommendations(
      copilot?.recommendations?.data?.recommendations ??
        copilot?.recommendations?.data?.aiRecommendations,
    ) ?? []
  const workload = copilot?.workload?.data ?? copilot?.workload
  const insights = copilot?.insights?.data ?? copilot?.insights

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 pb-8 sm:space-y-8"
    >
      <GlassCard className="relative overflow-hidden" padding="lg" glow>
        <div className="absolute inset-0 gradient-mesh opacity-50" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge variant="active" dot>
                Copilot Online
              </StatusBadge>
              <StatusBadge variant="success" dot>
                AI-Assisted Workflow
              </StatusBadge>
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              <span className="text-gradient-reddit">Moderator Copilot</span>
            </h1>
            <p className="max-w-2xl text-sm text-pulse-silver sm:text-base">
              AI-prioritized queue, recommendations, and workload intelligence for faster moderation
              decisions.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="rounded-xl border border-reddit/25 bg-reddit-soft/40 px-4 py-3">
              <div className="flex items-center gap-2">
                <ListTodo className="h-6 w-6 text-reddit" />
                <div>
                  <p className="text-[10px] text-pulse-gray">Queue</p>
                  <p className="text-2xl font-bold text-pulse-white">
                    {Array.isArray(queueItems) ? queueItems.length : 0}
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-pulse-border bg-pulse-elevated/60 px-4 py-3">
              <div className="flex items-center gap-2">
                <Cpu className="h-6 w-6 text-info" />
                <div>
                  <p className="text-[10px] text-pulse-gray">Pending Workload</p>
                  <p className="text-2xl font-bold text-pulse-white">
                    {workload?.pendingItems ?? workload?.totalPending ?? '—'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      <ApiErrorBanner message={errors.copilot} onRetry={refetch.copilot} />

      <ModeratorCopilotChat />

      {insights?.aiSummary && (
        <GlassCard glow>
          <SectionHeader
            title="Copilot Insights"
            subtitle="AI briefing for the current moderation window"
            badge={<Sparkles className="h-4 w-4 text-reddit" />}
          />
          <p className="mt-4 text-sm leading-relaxed text-pulse-silver">{insights.aiSummary}</p>
        </GlassCard>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {recommendations.length > 0 ? (
            <GlassCard>
              <SectionHeader
                title="Copilot Recommendations"
                subtitle="Suggested actions from the AI assistant"
                badge={<Lightbulb className="h-4 w-4 text-reddit" />}
              />
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {recommendations.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-xl border border-pulse-border bg-pulse-elevated/40 p-4"
                  >
                    <p className="text-sm font-semibold text-pulse-white">{rec.title}</p>
                    <p className="mt-2 text-xs text-pulse-silver">{rec.body}</p>
                  </div>
                ))}
              </div>
            </GlassCard>
          ) : (
            <AIRecommendations />
          )}

          {workload && (
            <GlassCard>
              <SectionHeader
                title="Moderator Workload"
                subtitle="Team capacity & queue distribution"
                badge={<BarChart3 className="h-4 w-4 text-info" />}
              />
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {Object.entries(workload)
                  .filter(([key]) => !['success', 'data'].includes(key))
                  .slice(0, 6)
                  .map(([key, value]) => (
                    <div
                      key={key}
                      className="rounded-xl border border-pulse-border bg-pulse-elevated/40 p-4 text-center"
                    >
                      <p className="text-2xl font-bold text-pulse-white">
                        {typeof value === 'number' ? value : '—'}
                      </p>
                      <p className="mt-1 text-[10px] uppercase tracking-wider text-pulse-gray">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </p>
                    </div>
                  ))}
              </div>
              {!Object.keys(workload).length && (
                <EmptyState title="No workload data" className="mt-4" />
              )}
            </GlassCard>
          )}
        </div>
        <LiveModerationQueue />
      </div>
    </motion.div>
  )
}
