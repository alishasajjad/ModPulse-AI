import { cn } from '@/utils/cn'

const variants = {
  critical: 'bg-danger/15 text-danger border-danger/30',
  high: 'bg-reddit/15 text-reddit border-reddit/30',
  medium: 'bg-warning/15 text-warning border-warning/30',
  low: 'bg-info/15 text-info border-info/30',
  success: 'bg-success/15 text-success border-success/30',
  neutral: 'bg-pulse-muted/50 text-pulse-silver border-pulse-border',
  active: 'bg-reddit-soft text-reddit border-reddit/20',
}

export function StatusBadge({ children, variant = 'neutral', className, dot = false }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize',
        variants[variant],
        className,
      )}
    >
      {dot && (
        <span
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            variant === 'critical' && 'bg-danger animate-pulse',
            variant === 'high' && 'bg-reddit animate-pulse',
            variant === 'medium' && 'bg-warning',
            variant === 'low' && 'bg-info',
            variant === 'success' && 'bg-success',
            variant === 'active' && 'bg-reddit animate-pulse',
            variant === 'neutral' && 'bg-pulse-gray',
          )}
        />
      )}
      {children}
    </span>
  )
}
