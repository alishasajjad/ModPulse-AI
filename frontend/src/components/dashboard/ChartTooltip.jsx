import { theme } from '@/data/theme'

export function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div
      className="rounded-xl border border-pulse-border bg-pulse-card/95 px-3 py-2 shadow-glass backdrop-blur-xl"
      style={{ borderColor: theme.colors.border }}
    >
      {label && <p className="mb-1 text-xs font-medium text-pulse-gray">{label}</p>}
      {payload.map((entry) => (
        <p key={entry.name} className="text-sm font-medium" style={{ color: entry.color }}>
          {entry.name}: {typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}
        </p>
      ))}
    </div>
  )
}
