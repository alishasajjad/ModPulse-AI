import { motion } from 'framer-motion'
import { Gauge, ShieldAlert } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useModPulse } from '@/hooks/useModPulse'
import { riskEngine as staticEngine } from '@/data/aiModeration'
import { cn } from '@/utils/cn'

export function RiskScoringEngine() {
  const { moderation } = useModPulse()
  const analysis = moderation?.lastAnalysis
  const riskEngine = analysis
    ? {
        overallScore: Math.round(analysis.riskScore ?? staticEngine.overallScore),
        communityDanger: analysis.recommendedAction === 'Ban' ? 'critical' : 'elevated',
        userClassification: analysis.userClassification ?? staticEngine.userClassification,
        escalationLikelihood: Math.round((analysis.toxicityScore ?? 0.7) * 100),
        confidence: Math.round((analysis.confidence ?? 0.94) * 100),
        factors: staticEngine.factors.map((f) => ({
          ...f,
          score: Math.round((analysis.toxicityScore ?? f.score / 100) * 100),
        })),
      }
    : staticEngine
  const score = riskEngine.overallScore
  const circumference = 2 * Math.PI * 54
  const offset = circumference - (score / 100) * circumference

  return (
    <GlassCard glow className="relative overflow-hidden">
      <SectionHeader
        title="Risk Scoring Engine"
        subtitle="AI-generated community danger assessment"
        badge={<Gauge className="h-4 w-4 text-reddit" />}
      />

      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-start">
        <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
          <svg className="-rotate-90" width="144" height="144" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="54" fill="none" stroke="#1f1f1f" strokeWidth="8" />
            <motion.circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              stroke="url(#riskGrad)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            />
            <defs>
              <linearGradient id="riskGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ff4500" />
                <stop offset="100%" stopColor="#ef4444" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute text-center">
            <p className="text-3xl font-bold text-pulse-white">{score}</p>
            <p className="text-[10px] text-pulse-gray">Risk Score</p>
          </div>
        </div>

        <div className="flex-1 space-y-4">
          <div className="flex flex-wrap gap-2">
            <StatusBadge variant="high" dot>
              {riskEngine.communityDanger}
            </StatusBadge>
            <StatusBadge variant="medium">{riskEngine.userClassification}</StatusBadge>
          </div>

          <div className="rounded-xl border border-pulse-border bg-pulse-elevated/40 p-3">
            <p className="text-xs text-pulse-gray">Escalation Likelihood</p>
            <div className="mt-2 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-pulse-muted">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${riskEngine.escalationLikelihood}%` }}
                  transition={{ duration: 0.8 }}
                  className="h-full rounded-full gradient-reddit"
                />
              </div>
              <span className="text-sm font-bold text-reddit">{riskEngine.escalationLikelihood}%</span>
            </div>
          </div>

          <p className="text-xs text-pulse-silver">
            Confidence: <span className="font-semibold text-success">{riskEngine.confidence}%</span>
          </p>

          <ul className="space-y-2">
            {riskEngine.factors.map((f, i) => (
              <li key={f.label}>
                <div className="flex justify-between text-[11px]">
                  <span className="text-pulse-gray">{f.label}</span>
                  <span className="text-pulse-silver">{f.score}%</span>
                </div>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-pulse-muted">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${f.score}%` }}
                    transition={{ delay: i * 0.1, duration: 0.6 }}
                    className={cn(
                      'h-full rounded-full',
                      f.score >= 75 ? 'bg-danger' : f.score >= 50 ? 'bg-reddit' : 'bg-warning',
                    )}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-lg border border-warning/20 bg-warning/10 px-3 py-2 text-xs text-warning">
        <ShieldAlert className="h-4 w-4 shrink-0" />
        Elevated risk — recommend increased mod staffing for peak hours
      </div>
    </GlassCard>
  )
}
