import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'

function getBarColor(value, type = 'toxic') {
  const pct = value <= 1 ? value * 100 : value
  if (type === 'spam') {
    if (pct >= 80) return 'bg-warning'
    if (pct >= 50) return 'bg-reddit/70'
    return 'bg-pulse-gray'
  }
  if (pct >= 90) return 'bg-danger'
  if (pct >= 70) return 'bg-reddit'
  if (pct >= 50) return 'bg-warning'
  return 'bg-success'
}

export function ScoreBar({ label, value, type = 'toxic', showPercent = true }) {
  const pct = Math.round((value <= 1 ? value * 100 : value))

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[10px]">
        <span className="text-pulse-gray">{label}</span>
        {showPercent && <span className="font-mono text-pulse-silver">{pct}%</span>}
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-pulse-muted">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className={cn('h-full rounded-full', getBarColor(value, type))}
        />
      </div>
    </div>
  )
}
