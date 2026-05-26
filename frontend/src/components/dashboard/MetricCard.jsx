import { motion } from 'framer-motion'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { MiniSparkline } from '@/components/dashboard/MiniSparkline'
import { metricStatusVariant } from '@/data/commandCenter'
import { cn } from '@/utils/cn'
import { formatNumber, formatPercent } from '@/utils/formatters'

export function MetricCard({
  label,
  value,
  suffix = '',
  change,
  trend = 'up',
  status,
  icon: Icon,
  sparkline,
  delay = 0,
  invertTrend = false,
}) {
  const changePositive = change > 0
  const trendGood = invertTrend ? !changePositive : changePositive

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
    >
      <GlassCard className="group relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-reddit/5 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-reddit/10 blur-2xl transition-all duration-500 group-hover:bg-reddit/20 group-hover:glow-reddit" />

        <div className="relative space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium uppercase tracking-wide text-pulse-gray sm:text-sm sm:normal-case sm:tracking-normal sm:text-pulse-silver">
                {label}
              </p>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-bold tracking-tight text-pulse-white sm:text-3xl">
                  {typeof value === 'number' && !suffix.includes('/')
                    ? formatNumber(value)
                    : value}
                </span>
                {suffix && (
                  <span className="text-lg font-semibold text-pulse-silver">{suffix}</span>
                )}
              </div>
            </div>
            {Icon && (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-reddit/20 bg-reddit-soft text-reddit transition-all duration-300 group-hover:glow-reddit sm:h-11 sm:w-11">
                <Icon className="h-5 w-5" />
              </div>
            )}
          </div>

          {sparkline && (
            <div className="opacity-70 transition-opacity group-hover:opacity-100">
              <MiniSparkline data={sparkline} positive={trendGood} />
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            {change !== undefined && (
              <div
                className={cn(
                  'flex items-center gap-1 text-xs font-medium',
                  trendGood ? 'text-success' : 'text-danger',
                )}
              >
                {changePositive ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                <span>{formatPercent(change)}</span>
              </div>
            )}
            {status && (
              <StatusBadge variant={metricStatusVariant[status] ?? 'neutral'} className="text-[10px]">
                {status}
              </StatusBadge>
            )}
          </div>
        </div>
      </GlassCard>
    </motion.div>
  )
}
