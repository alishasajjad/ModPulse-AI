import { motion } from 'framer-motion'
import { useNavigate, useLocation } from 'react-router-dom'
import { ArrowRight, Lightbulb } from 'lucide-react'
import { useToast } from '@/context/ToastContext'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useModPulse } from '@/hooks/useModPulse'
import { aiRecommendations as staticRecommendations } from '@/data/aiModeration'

const riskVariant = { critical: 'critical', high: 'high', medium: 'medium' }

function mapRecommendations(recs) {
  return recs.map((r, i) => ({
    id: r.id ?? i,
    title: r.title ?? r.headline ?? 'Recommendation',
    body: r.body ?? r.description ?? r.message ?? '',
    risk: (r.risk ?? r.severity ?? 'medium').toLowerCase(),
    action: r.action ?? r.suggestedAction ?? 'Review',
  }))
}

export function AIRecommendations() {
  const navigate = useNavigate()
  const location = useLocation()
  const { addToast } = useToast()
  const { moderation } = useModPulse()
  const data = moderation?.recommendations?.length
    ? mapRecommendations(moderation.recommendations)
    : staticRecommendations

  return (
    <GlassCard glow>
      <SectionHeader
        title="AI Moderation Recommendations"
        subtitle="Contextual suggestions & escalation predictions"
        badge={<Lightbulb className="h-4 w-4 text-reddit" />}
      />

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {data.map((rec, i) => (
          <motion.div
            key={rec.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="group rounded-xl border border-pulse-border bg-pulse-elevated/40 p-4 transition-all hover:border-reddit/30 hover:shadow-glow-subtle"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-pulse-white">{rec.title}</p>
              <StatusBadge variant={riskVariant[rec.risk]} className="shrink-0 text-[10px]">
                {rec.risk}
              </StatusBadge>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-pulse-silver">{rec.body}</p>
            <button
              type="button"
              onClick={() => {
                if (location.pathname === '/copilot') return
                addToast({ type: 'info', title: rec.title, message: 'Opening moderation queue…' })
                navigate('/copilot')
              }}
              className="mt-3 flex items-center gap-1 text-xs font-semibold text-reddit transition-all group-hover:gap-2"
            >
              {rec.action}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  )
}
