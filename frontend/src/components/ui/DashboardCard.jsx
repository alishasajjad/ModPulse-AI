import { motion } from 'framer-motion'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { cn } from '@/utils/cn'
import { formatNumber, formatPercent } from '@/utils/formatters'

export function DashboardCard({
  label,
  value,
  change,
  trend = 'up',
  icon: Icon,
  suffix = '',
  className,
  delay = 0,
}) {
  const isPositive = trend === 'up'
  const changePositive = change > 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <GlassCard className={cn('group relative overflow-hidden', className)}>
        <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-reddit/5 blur-2xl transition-all duration-500 group-hover:bg-reddit/10" />
        <div className="relative flex items-start justify-between">
          <div className="space-y-3">
            <p className="text-sm font-medium text-pulse-silver">{label}</p>
            <p className="text-3xl font-bold tracking-tight text-pulse-white">
              {typeof value === 'number' ? formatNumber(value) : value}
              {suffix}
            </p>
            {change !== undefined && (
              <div
                className={cn(
                  'flex items-center gap-1 text-xs font-medium',
                  changePositive ? 'text-success' : 'text-danger',
                )}
              >
                {changePositive ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                <span>{formatPercent(change)}</span>
                <span className="text-pulse-gray">vs last period</span>
              </div>
            )}
          </div>
          {Icon && (
            <div
              className={cn(
                'flex h-11 w-11 items-center justify-center rounded-xl border transition-colors duration-300',
                isPositive
                  ? 'border-reddit/20 bg-reddit-soft text-reddit group-hover:glow-reddit'
                  : 'border-pulse-border bg-pulse-elevated text-pulse-silver',
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
          )}
        </div>
      </GlassCard>
    </motion.div>
  )
}
