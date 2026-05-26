import { useState } from 'react'
import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { useModPulse } from '@/hooks/useModPulse'
import { ensureArray } from '@/utils/safeData'
import { sentimentHeatmap as staticHeatmap } from '@/data/communityIntelligence'
import { cn } from '@/utils/cn'

const hours = ['h6', 'h12', 'h18', 'h24']
const hourLabels = ['6am', '12pm', '6pm', '12am']

function getSentimentColor(value) {
  if (value >= 75) return 'bg-success/80 shadow-[0_0_8px_rgba(34,197,94,0.3)]'
  if (value >= 60) return 'bg-success/40'
  if (value >= 50) return 'bg-violet-500/40'
  if (value >= 40) return 'bg-warning/50'
  return 'bg-reddit/60 shadow-[0_0_8px_rgba(255,69,0,0.2)]'
}

export function SentimentHeatmap() {
  const { community } = useModPulse()
  const raw = ensureArray(community?.sentimentHeatmap)
  const data = raw.length ? raw : staticHeatmap
  const [tooltip, setTooltip] = useState(null)

  return (
    <GlassCard>
      <SectionHeader
        title="Emotional Sentiment Heatmap"
        subtitle="Hourly mood intensity by day"
      />

      <div className="mt-6 overflow-x-auto">
        <div className="min-w-[400px]">
          <div className="mb-2 grid grid-cols-5 gap-1 text-center text-[10px] font-medium uppercase tracking-wider text-pulse-gray">
            <div />
            {hourLabels.map((h) => (
              <div key={h}>{h}</div>
            ))}
          </div>
          {data.map((row, rowIdx) => (
            <motion.div
              key={row.day}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: rowIdx * 0.04 }}
              className="mb-1 grid grid-cols-5 gap-1"
            >
              <div className="flex items-center justify-end pr-2 text-xs text-pulse-gray">{row.day}</div>
              {hours.map((h) => {
                const value = row[h]
                return (
                  <button
                    key={h}
                    type="button"
                    className={cn(
                      'aspect-square min-h-[32px] rounded-md transition-all duration-200 hover:scale-110',
                      getSentimentColor(value),
                    )}
                    onMouseEnter={() => setTooltip({ day: row.day, hour: h, value })}
                    onMouseLeave={() => setTooltip(null)}
                    aria-label={`${row.day} ${h}: ${value}% positive`}
                  />
                )
              })}
            </motion.div>
          ))}
        </div>
      </div>

      {tooltip && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-sm"
        >
          <span className="text-pulse-white">{tooltip.day}</span>
          <span className="text-pulse-gray">·</span>
          <span className="font-medium text-success">{tooltip.value}% positive sentiment</span>
        </motion.div>
      )}

      <div className="mt-4 flex items-center justify-end gap-2 text-[10px] text-pulse-gray">
        <span>Negative</span>
        <div className="flex gap-0.5">
          {[38, 48, 58, 72, 85].map((v) => (
            <div key={v} className={cn('h-3 w-5 rounded-sm', getSentimentColor(v))} />
          ))}
        </div>
        <span>Positive</span>
      </div>
    </GlassCard>
  )
}
