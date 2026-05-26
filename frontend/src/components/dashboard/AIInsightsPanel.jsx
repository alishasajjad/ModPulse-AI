import { motion } from 'framer-motion'
import { useNavigate, useLocation } from 'react-router-dom'
import { ArrowRight, Brain, Lightbulb, TrendingUp, AlertTriangle } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useModPulse } from '@/hooks/useModPulse'
import { useToast } from '@/context/ToastContext'
import { aiInsights as staticInsights } from '@/data/commandCenter'
import { cn } from '@/utils/cn'

const typeIcons = {
  warning: AlertTriangle,
  recommendation: Lightbulb,
  prediction: TrendingUp,
  success: Brain,
  threat: AlertTriangle,
  copilot: Brain,
  health: TrendingUp,
}

const riskVariant = {
  high: 'high',
  medium: 'medium',
  low: 'success',
}

const routeByType = {
  threat: '/threat-detection',
  copilot: '/copilot',
  health: '/community-intelligence',
  warning: '/alerts',
}

export function AIInsightsPanel() {
  const navigate = useNavigate()
  const location = useLocation()
  const { addToast } = useToast()
  const { dashboard } = useModPulse()
  const data = dashboard?.aiInsights?.length ? dashboard.aiInsights : staticInsights

  const openInsight = (insight) => {
    const path = routeByType[insight.type] || '/analytics'
    if (location.pathname === path) return
    addToast({ type: 'info', title: insight.title, message: 'Opening related workspace…' })
    navigate(path)
  }

  return (
    <GlassCard glow className="relative overflow-hidden">
      <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-reddit/10 blur-3xl" />
      <SectionHeader
        title="AI Insights Panel"
        subtitle="Generated recommendations & predicted risks"
        badge={<Brain className="h-4 w-4 text-reddit" />}
      />

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {data.map((insight, i) => {
          const Icon = typeIcons[insight.type] ?? Lightbulb

          return (
            <motion.div
              key={insight.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="group rounded-xl border border-pulse-border bg-pulse-elevated/40 p-4 transition-all duration-300 hover:border-reddit/30 hover:shadow-glow-subtle"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-reddit-soft text-reddit">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-pulse-white">{insight.title}</p>
                    <StatusBadge variant={riskVariant[insight.risk] ?? 'medium'} className="shrink-0 text-[10px]">
                      {insight.risk ?? 'medium'}
                    </StatusBadge>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-pulse-silver">{insight.body}</p>
                  <button
                    type="button"
                    onClick={() => openInsight(insight)}
                    className={cn(
                      'mt-3 flex items-center gap-1 text-xs font-semibold text-reddit',
                      'transition-all group-hover:gap-2',
                    )}
                  >
                    {insight.action ?? 'View details'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </GlassCard>
  )
}
