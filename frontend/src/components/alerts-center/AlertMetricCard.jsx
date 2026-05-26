import { motion } from 'framer-motion'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { MiniSparkline } from '@/components/dashboard/MiniSparkline'
import { metricStatusVariant } from '@/data/commandCenter'
import { cn } from '@/utils/cn'
import { formatNumber, formatPercent } from '@/utils/formatters'

const severityBorder = {
  danger: 'hover:border-danger/40 group-hover:shadow-[0_0_24px_rgba(239,68,68,0.2)]',
  reddit: 'hover:border-reddit/40 group-hover:shadow-[0_0_20px_rgba(255,69,0,0.15)]',
  warning: 'hover:border-warning/40',
  success: 'hover:border-success/30',
  info: 'hover:border-info/30',
}

const iconBg = {
  danger: 'border-danger/30 bg-danger/15 text-danger',
  reddit: 'border-reddit/30 bg-reddit-soft text-reddit',
  warning: 'border-warning/30 bg-warning/15 text-warning',
  success: 'border-success/30 bg-success/15 text-success',
  info: 'border-info/30 bg-info/15 text-info',
}

export function AlertMetricCard({
  label,
  value,
  change,
  trend = 'up',
  status,
  severityColor = 'reddit',
  icon: Icon,
  sparkline,
  delay = 0,
  invertTrend = false,
}) {
  const changePositive = change > 0
  const trendGood = invertTrend ? !changePositive : changePositive

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      whileHover={{ y: -4 }}
    >
      <GlassCard className={cn('group relative overflow-hidden', severityBorder[severityColor])}>
        <div className="relative space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-pulse-silver sm:text-sm">{label}</p>
              <p className="mt-2 text-2xl font-bold text-pulse-white sm:text-3xl">
                {formatNumber(value)}
              </p>
            </div>
            {Icon && (
              <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border', iconBg[severityColor])}>
                <Icon className="h-5 w-5" />
              </div>
            )}
          </div>
          {sparkline && (
            <MiniSparkline
              data={sparkline}
              color={severityColor === 'danger' ? '#ef4444' : severityColor === 'success' ? '#22c55e' : '#ff4500'}
              positive={!invertTrend || trendGood}
            />
          )}
          <div className="flex items-center justify-between">
            <div className={cn('flex items-center gap-1 text-xs font-medium', trendGood && invertTrend ? 'text-success' : invertTrend ? 'text-danger' : trendGood ? 'text-success' : 'text-danger')}>
              {changePositive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
              <span>{formatPercent(change)}</span>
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
