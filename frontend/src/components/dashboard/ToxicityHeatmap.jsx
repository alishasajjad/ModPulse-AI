import { useState } from 'react'
import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { useModPulse } from '@/hooks/useModPulse'
import {
  toxicityHeatmap as staticHeatmap,
  heatmapDays,
  heatmapDayLabels,
} from '@/data/commandCenter'
import { cn } from '@/utils/cn'

function getHeatColor(value) {
  if (value >= 80) return 'bg-reddit shadow-[0_0_12px_rgba(255,69,0,0.5)]'
  if (value >= 60) return 'bg-reddit/80'
  if (value >= 40) return 'bg-reddit/50'
  if (value >= 20) return 'bg-reddit/25'
  return 'bg-reddit/10'
}

export function ToxicityHeatmap() {
  const { dashboard, community } = useModPulse()
  const data =
    community?.sentimentHeatmap ??
    dashboard?.toxicityHeatmap ??
    staticHeatmap
  const [tooltip, setTooltip] = useState(null)

  return (
    <GlassCard>
      <SectionHeader
        title="Toxicity Heatmap Timeline"
        subtitle="Hourly toxicity intensity by day — hover for details"
      />

      <div className="mt-6 overflow-x-auto">
        <div className="min-w-[560px]">
          <div className="mb-2 grid grid-cols-8 gap-1 text-center text-[10px] font-medium uppercase tracking-wider text-pulse-gray">
            <div />
            {heatmapDayLabels.map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          {data.map((row, rowIdx) => (
            <motion.div
              key={row.hour}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: rowIdx * 0.03 }}
              className="mb-1 grid grid-cols-8 gap-1"
            >
              <div className="flex items-center justify-end pr-2 text-xs text-pulse-gray">
                {row.hour}
              </div>
              {heatmapDays.map((day) => {
                const value = row[day]
                return (
                  <button
                    key={day}
                    type="button"
                    className={cn(
                      'aspect-square min-h-[28px] rounded-md transition-all duration-200 hover:scale-110 hover:z-10',
                      getHeatColor(value),
                    )}
                    onMouseEnter={() =>
                      setTooltip({ hour: row.hour, day, value })
                    }
                    onMouseLeave={() => setTooltip(null)}
                    aria-label={`${row.hour} ${day}: ${value}% toxicity`}
                  />
                )
              })}
            </motion.div>
          ))}
        </div>
      </div>

      {tooltip && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 inline-flex items-center gap-3 rounded-xl border border-reddit/30 bg-reddit-soft/30 px-4 py-2"
        >
          <span className="text-sm font-medium text-pulse-white">
            {tooltip.day.toUpperCase()} · {tooltip.hour}
          </span>
          <span className="text-sm text-reddit">{tooltip.value}% toxicity</span>
          {tooltip.value >= 70 && (
            <span className="text-xs text-danger">⚠ Spike detected</span>
          )}
        </motion.div>
      )}

      <div className="mt-4 flex items-center justify-end gap-2 text-[10px] text-pulse-gray">
        <span>Low</span>
        <div className="flex gap-0.5">
          {[10, 25, 50, 80].map((v) => (
            <div key={v} className={cn('h-3 w-6 rounded-sm', getHeatColor(v))} />
          ))}
        </div>
        <span>High</span>
      </div>
    </GlassCard>
  )
}
