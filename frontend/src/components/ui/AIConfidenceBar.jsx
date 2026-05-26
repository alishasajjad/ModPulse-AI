import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'

export function AIConfidenceBar({ value = 0, label = 'AI Confidence', showPercent = true, size = 'md' }) {
  const pct = Math.round(Math.min(100, Math.max(0, value * (value <= 1 ? 100 : 1))))
  const color = pct >= 85 ? 'bg-danger' : pct >= 60 ? 'bg-reddit' : 'bg-success'

  return (
    <div className={cn('w-full', size === 'sm' && 'text-[10px]')}>
      <div className="mb-1 flex justify-between text-xs text-pulse-gray">
        <span>{label}</span>
        {showPercent && <span className="font-mono font-semibold text-pulse-white">{pct}%</span>}
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-pulse-muted">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5 }}
          className={cn('h-full rounded-full', color)}
        />
      </div>
    </div>
  )
}
