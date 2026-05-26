import { useState } from 'react'
import { motion } from 'framer-motion'
import { Bot, Clock } from 'lucide-react'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { ScoreBar } from '@/components/ai-moderation/ScoreBar'
import { HighlightedContent } from '@/components/ai-moderation/HighlightedContent'
import { ModerationActions } from '@/components/ai-moderation/ModerationActions'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { riskGlow } from '@/data/aiModeration'
import { formatRelativeTime } from '@/utils/formatters'
import { useModPulse } from '@/hooks/useModPulse'
import { DESTRUCTIVE_ACTIONS } from '@/utils/moderationActions'
import { cn } from '@/utils/cn'

export function QueueCard({ item, index }) {
  const { runQueueAction } = useModPulse()
  const [pending, setPending] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleAction = async (actionId) => {
    if (!item.queueId) return
    if (DESTRUCTIVE_ACTIONS.has(actionId)) {
      setConfirm({ actionId })
      return
    }
    setPending(actionId)
    setLoading(true)
    try {
      await runQueueAction(item.queueId, actionId)
    } finally {
      setLoading(false)
      setPending(null)
    }
  }

  const confirmAction = async () => {
    if (!confirm) return
    setLoading(true)
    try {
      await runQueueAction(item.queueId, confirm.actionId)
      setConfirm(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <motion.article
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.06 }}
        className={cn(
          'rounded-xl border bg-pulse-elevated/50 p-4 transition-all duration-300 hover:bg-pulse-elevated/80',
          riskGlow[item.risk] ?? riskGlow.low,
          loading && 'opacity-70',
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.06 }}
              className="flex flex-wrap items-center gap-2"
            >
              <span className="font-medium text-reddit">{item.user}</span>
              <span className="text-pulse-gray">·</span>
              <span className="text-sm text-pulse-silver">{item.community}</span>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.06 }}
              className="mt-1 flex items-center gap-2 text-[11px] text-pulse-gray"
            >
              <Clock className="h-3 w-3" />
              {formatRelativeTime(new Date(item.timestamp))}
            </motion.div>
          </div>
          <StatusBadge variant={item.risk} dot>
            {item.risk}
          </StatusBadge>
        </div>

        <div className="mt-3 rounded-lg border border-pulse-border/80 bg-pulse-black/40 p-3">
          <HighlightedContent text={item.content} keywords={item.toxicKeywords} />
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <ScoreBar label="Toxicity" value={item.toxicity} type="toxic" />
          <ScoreBar label="AI Confidence" value={item.aiConfidence} type="toxic" />
          <ScoreBar label="Spam Score" value={item.spamScore} type="spam" />
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-lg border border-reddit/15 bg-reddit-soft/20 p-2.5">
          <Bot className="mt-0.5 h-4 w-4 shrink-0 text-reddit" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-reddit">AI Analysis</p>
            <p className="mt-0.5 text-xs leading-relaxed text-pulse-silver">{item.aiExplanation}</p>
            <p className="mt-1 text-[11px] font-medium text-pulse-white">
              Suggested: <span className="text-reddit">{item.suggestedAction}</span>
            </p>
          </div>
        </div>

        <div className="mt-4 border-t border-pulse-border/50 pt-4">
          <ModerationActions
            compact
            onAction={handleAction}
            confirmed={pending}
            disabled={loading || !item.queueId}
          />
        </div>
      </motion.article>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={confirmAction}
        title="Confirm moderation action"
        message={`Apply "${confirm?.actionId}" to ${item.user}? This will be logged and synced live.`}
        confirmLabel="Apply action"
        loading={loading}
      />
    </>
  )
}
