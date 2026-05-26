import { cn } from '@/utils/cn'

export function GlassCard({
  children,
  className,
  hover = true,
  glow = false,
  padding = 'default',
  ...props
}) {
  const paddingClasses = {
    none: '',
    sm: 'p-4',
    default: 'p-6',
    lg: 'p-8',
  }

  return (
    <div
      className={cn(
        'glass-card',
        hover && 'glass-card-hover',
        glow && 'glow-reddit',
        paddingClasses[padding],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
