import { useState } from 'react'
import { motion } from 'framer-motion'
import { Brain, FileWarning, MessageSquare, Scale, Send } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useModPulse } from '@/hooks/useModPulse'
import { aiDecisionSample as staticSample } from '@/data/aiModeration'
import { cn } from '@/utils/cn'
import { AIExplanationPanel } from '@/components/os/AIExplanationPanel'

const severityColor = {
  critical: 'text-danger border-danger/30 bg-danger/10',
  high: 'text-reddit border-reddit/30 bg-reddit-soft',
}

function buildSampleFromAnalysis(analysis) {
  return {
    flaggedPhrases: [],
    sentiment: {
      negative: analysis.toxicityScore ?? 0.5,
      neutral: analysis.sentiment === 'neutral' ? 0.5 : 0.2,
      positive: analysis.sentiment === 'positive' ? 0.7 : 0.1,
    },
    ruleViolations: [
      analysis.recommendedAction !== 'Safe' ? `Action: ${analysis.recommendedAction}` : null,
    ].filter(Boolean),
    reasoning: [
      `Toxicity ${((analysis.toxicityScore ?? 0) * 100).toFixed(0)}% · Spam ${((analysis.spamProbability ?? 0) * 100).toFixed(0)}%`,
      `Risk score ${analysis.riskScore ?? '—'} · Provider ${analysis.analysisProvider ?? 'AI'}`,
      `Recommended: ${analysis.recommendedAction ?? 'Review'}`,
    ],
  }
}

export function AIDecisionEngine() {
  const { moderation, analyzeComment } = useModPulse()
  const [commentText, setCommentText] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [persistedAnalysis, setPersistedAnalysis] = useState(null)

  const analysis = persistedAnalysis ?? moderation?.lastAnalysis
  const sample = analysis ? buildSampleFromAnalysis(analysis) : staticSample
  const { flaggedPhrases, sentiment, ruleViolations, reasoning } = sample

  const handleAnalyze = async (e) => {
    e.preventDefault()
    if (!commentText.trim()) return
    setAnalyzing(true)
    try {
      const res = await analyzeComment(commentText.trim())
      const data = res?.data ?? res
      if (data) setPersistedAnalysis(data)
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <GlassCard>
      <SectionHeader
        title="AI Decision Engine"
        subtitle="Analyze comment text via live moderation API"
        badge={<Brain className="h-4 w-4 text-reddit" />}
      />

      <form onSubmit={handleAnalyze} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder="Paste comment to analyze…"
          className="flex-1 rounded-xl border border-pulse-border bg-pulse-elevated/60 px-4 py-2.5 text-sm text-pulse-white placeholder:text-pulse-gray focus:border-reddit/50 focus:outline-none"
        />
        <button
          type="submit"
          disabled={analyzing}
          className="flex items-center justify-center gap-2 rounded-xl gradient-reddit px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {analyzing ? 'Analyzing…' : 'Analyze'}
        </button>
      </form>

      {analysis && (
        <p className="mt-2 text-xs text-pulse-gray">
          Last result · {analysis.recommendedAction} · persists until you analyze again
        </p>
      )}

      {analysis && (
        <div className="mt-4">
          <AIExplanationPanel analysis={analysis} />
        </div>
      )}

      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-pulse-gray">
              <MessageSquare className="h-3.5 w-3.5" />
              Toxic Phrase Analysis
            </p>
            <ul className="space-y-2">
              {flaggedPhrases.length ? (
                flaggedPhrases.map((p, i) => (
                  <motion.li
                    key={p.phrase}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className={cn(
                      'rounded-lg border px-3 py-2 text-sm',
                      severityColor[p.severity] ?? severityColor.high,
                    )}
                  >
                    <span className="font-medium">&ldquo;{p.phrase}&rdquo;</span>
                    <p className="mt-0.5 text-[11px] opacity-80">{p.rule}</p>
                  </motion.li>
                ))
              ) : (
                <li className="rounded-lg border border-pulse-border px-3 py-2 text-xs text-pulse-silver">
                  No flagged phrases — heuristic / model scan complete
                </li>
              )}
            </ul>
          </div>

          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-pulse-gray">
              <Scale className="h-3.5 w-3.5" />
              Sentiment Analysis
            </p>
            <div className="space-y-2">
              {Object.entries(sentiment).map(([key, val]) => (
                <div key={key} className="flex items-center gap-2">
                  <span className="w-16 capitalize text-xs text-pulse-gray">{key}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-pulse-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${val * 100}%` }}
                      className={cn(
                        'h-full rounded-full',
                        key === 'negative' ? 'bg-danger' : key === 'positive' ? 'bg-success' : 'bg-pulse-gray',
                      )}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-xs text-pulse-silver">
                    {Math.round(val * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-pulse-gray">
              <FileWarning className="h-3.5 w-3.5" />
              Rule Violations
            </p>
            <ul className="space-y-1.5">
              {ruleViolations.map((rule) => (
                <li
                  key={rule}
                  className="flex items-center gap-2 rounded-lg border border-pulse-border bg-pulse-elevated/40 px-3 py-2 text-xs text-pulse-silver"
                >
                  <StatusBadge variant="high" className="text-[9px]">!</StatusBadge>
                  {rule}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-pulse-gray">
              Context-Aware Reasoning
            </p>
            <ol className="space-y-2">
              {reasoning.map((step, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-2 text-xs leading-relaxed text-pulse-silver"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-reddit-soft text-[10px] font-bold text-reddit">
                    {i + 1}
                  </span>
                  {step}
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </GlassCard>
  )
}
