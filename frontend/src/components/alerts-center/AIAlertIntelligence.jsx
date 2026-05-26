import { motion } from 'framer-motion'
import { ArrowRight, Brain } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useModPulse } from '@/hooks/useModPulse'
import { aiAlertIntelligence as staticIntelligence } from '@/data/alertsCenter'

export function AIAlertIntelligence() {
  const { alerts } = useModPulse()
  const summary = alerts?.overview?.data?.aiSummary
  const data = summary
    ? [
        {
          id: 1,
          type: 'summary',
          title: 'Threat Overview',
          body: summary,
          risk: 'high',
          action: 'Review posture',
        },
      ]
    : staticIntelligence

  return (
    <GlassCard glow className="border-reddit/10">
      <SectionHeader
        title="AI Alert Intelligence Panel"
        subtitle="Summaries, predictions & automated interventions"
        badge={<Brain className="h-4 w-4 text-reddit" />}
      />

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {data.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="rounded-xl border border-pulse-border bg-pulse-elevated/40 p-4 transition-all hover:border-reddit/30"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-pulse-white">{item.title}</p>
              <StatusBadge variant={item.risk} className="shrink-0 text-[10px]">
                {item.risk}
              </StatusBadge>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-pulse-silver">{item.summary}</p>
            <p className="mt-2 text-[11px] italic text-pulse-gray">{item.reasoning}</p>
            <button
              type="button"
              className="mt-3 flex items-center gap-1 text-xs font-semibold text-reddit"
            >
              {item.action}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  )
}
