import { useState } from 'react'
import { ChevronDown, ChevronUp, Brain } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { cn } from '@/utils/cn'

const CATEGORY_LABELS = {
  harassment: 'Harassment',
  hate_speech: 'Hate Speech',
  spam: 'Spam',
  threat: 'Threat',
  abuse: 'Abuse',
  profanity: 'Profanity',
}

export function AIExplanationPanel({ analysis }) {
  const [expanded, setExpanded] = useState(false)
  if (!analysis) return null

  const category = analysis.toxicityCategory || 'abuse'
  const phrases = Array.isArray(analysis.highlightedPhrases) ? analysis.highlightedPhrases : []
  const confidence = analysis.confidence ?? Math.round((analysis.toxicityScore || 0) * 100)
  const provider = analysis.provider || analysis.analysisProvider || 'heuristic'

  return (
    <GlassCard className="border-reddit/15">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-reddit" />
          <h3 className="text-sm font-semibold text-pulse-white">AI Analysis</h3>
        </div>
        <StatusBadge variant={confidence >= 70 ? 'danger' : 'warning'}>
          {confidence}% confidence
        </StatusBadge>
      </div>

      <p className="mt-3 text-sm text-pulse-silver">
        {analysis.reasonSummary || 'Content flagged based on toxicity and pattern signals.'}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <StatusBadge variant="neutral">{CATEGORY_LABELS[category] || category}</StatusBadge>
        <StatusBadge variant="neutral">{provider}</StatusBadge>
        <StatusBadge variant="neutral">Risk {analysis.riskScore ?? '—'}</StatusBadge>
      </div>

      {phrases.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-pulse-gray">Flagged phrases</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {phrases.map((p) => (
              <span
                key={p}
                className="rounded-lg border border-danger/30 bg-danger/10 px-2 py-0.5 text-xs text-danger"
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="mt-4 flex items-center gap-1 text-xs font-medium text-reddit hover:underline"
      >
        {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        AI Reasoning
      </button>

      {expanded && (
        <p className={cn('mt-2 rounded-xl border border-pulse-border bg-pulse-elevated/50 p-3 text-xs text-pulse-silver')}>
          {analysis.aiReasoning || 'Detailed reasoning unavailable for this analysis.'}
        </p>
      )}
    </GlassCard>
  )
}
