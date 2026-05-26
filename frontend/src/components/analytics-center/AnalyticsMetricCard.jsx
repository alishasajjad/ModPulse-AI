import { motion } from 'framer-motion'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { MiniSparkline } from '@/components/dashboard/MiniSparkline'
import { metricStatusVariant } from '@/data/commandCenter'
import { cn } from '@/utils/cn'
import { formatNumber, formatPercent } from '@/utils/formatters'

const accentStyles = {
  reddit: { border: 'hover:border-reddit/40', icon: 'border-reddit/30 bg-reddit-soft text-reddit', spark: '#ff4500' },
  info: { border: 'hover:border-info/40 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)]', icon: 'border-info/30 bg-info/15 text-info', spark: '#3b82f6' },
  success: { border: 'hover:border-success/40', icon: 'border-success/30 bg-success/15 text-success', spark: '#22c55e' },
}

export function AnalyticsMetricCard({
  label,
  value,
  suffix = '',
  change,
  trend = 'up',
  status,
  accent = 'reddit',
  icon: Icon,
  sparkline,
  delay = 0,
  invertTrend = false,
}) {
  const changePositive = change > 0
  const trendGood = invertTrend ? !changePositive : changePositive
  const styles = accentStyles[accent] ?? accentStyles.reddit
  const displayValue =
    typeof value === 'number' && suffix !== '/100' && !suffix.includes('/')
      ? formatNumber(value)
      : value

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      whileHover={{ y: -4 }}
    >
      <GlassCard className={cn('group relative overflow-hidden', styles.border)}>
        <div className="relative space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-pulse-silver sm:text-sm">{label}</p>
              <p className="mt-2 text-2xl font-bold text-pulse-white sm:text-3xl">
                {displayValue}
                {suffix && <span className="text-lg text-pulse-silver">{suffix}</span>}
              </p>
            </div>
            {Icon && (
              <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border', styles.icon)}>
                <Icon className="h-5 w-5" />
              </div>
            )}
          </div>
          {sparkline && <MiniSparkline data={sparkline} color={styles.spark} positive={trendGood} />}
          <div className="flex items-center justify-between">
            <div className={cn('flex items-center gap-1 text-xs font-medium', trendGood ? 'text-success' : 'text-danger')}>
              {changePositive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
              <span>{formatPercent(change)}</span>
              <span className="text-pulse-gray">vs prior</span>
            </div>
            <StatusBadge variant={metricStatusVariant[status] ?? 'neutral'} className="text-[10px]">
              {status}
            </StatusBadge>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  )
}
