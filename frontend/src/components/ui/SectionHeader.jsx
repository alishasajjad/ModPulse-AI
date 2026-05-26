import { cn } from '@/utils/cn'

export function SectionHeader({
  title,
  subtitle,
  action,
  className,
  badge,
}) {
  return (
    <div className={cn('flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div>
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold tracking-tight text-pulse-white sm:text-xl">
            {title}
          </h2>
          {badge}
        </div>
        {subtitle && (
          <p className="mt-1 text-sm text-pulse-silver">{subtitle}</p>
        )}
      </div>
      {action && <div className="mt-3 shrink-0 sm:mt-0">{action}</div>}
    </div>
  )
}
