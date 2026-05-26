import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { QueueCard } from '@/components/ai-moderation/QueueCard'
import { useModPulse } from '@/hooks/useModPulse'
import { moderationQueue as staticQueue } from '@/data/aiModeration'

function mapQueueItem(item, index) {
  return {
    id: item.id ?? item.queueId ?? item._id ?? index,
    queueId: item.queueId ?? item.id,
    user: item.user ?? item.username ?? 'u/unknown',
    community: item.community ?? item.subreddit ?? 'r/unknown',
    content: item.content ?? item.commentText ?? '',
    toxicKeywords: item.toxicKeywords ?? item.flaggedKeywords ?? [],
    toxicity: item.toxicity ?? item.toxicityScore ?? 0,
    aiConfidence: item.aiConfidence ?? item.confidence ?? 0.9,
    spamScore: item.spamScore ?? item.spamProbability ?? 0,
    risk: item.risk ?? (item.riskScore >= 80 ? 'critical' : item.riskScore >= 60 ? 'high' : 'medium'),
    timestamp: item.timestamp ?? (item.createdAt ? new Date(item.createdAt).getTime() : Date.now()),
    aiExplanation: item.aiExplanation ?? item.explanation ?? '',
    suggestedAction: item.suggestedAction ?? item.recommendedAction ?? 'Review',
  }
}

export function LiveModerationQueue() {
  const { moderation } = useModPulse()
  const raw = moderation?.queue?.length ? moderation.queue : staticQueue
  const data = raw.map(mapQueueItem)

  return (
    <GlassCard
      className="flex max-h-[calc(100vh-8rem)] flex-col lg:sticky lg:top-20"
      padding="default"
    >
      <SectionHeader
        title="Live Moderation Queue"
        subtitle="AI-prioritized items awaiting action"
        badge={
          <StatusBadge variant="active" dot>
            {data.length} active
          </StatusBadge>
        }
      />

      <div className="mt-4 flex-1 space-y-4 overflow-y-auto pr-1 scrollbar-thin">
        {data.map((item, i) => (
          <QueueCard key={item.id} item={item} index={i} />
        ))}
      </div>
    </GlassCard>
  )
}
