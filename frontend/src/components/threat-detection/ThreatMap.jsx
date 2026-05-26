import { motion } from 'framer-motion'
import { MapPin } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { useModPulse } from '@/hooks/useModPulse'
import { threatMapZones as staticZones } from '@/data/threatDetection'
import { cn } from '@/utils/cn'

export function ThreatMap() {
  const { threat } = useModPulse()
  const data = threat?.threatMap ?? staticZones

  return (
    <GlassCard className="relative overflow-hidden">
      <SectionHeader
        title="Live Threat Map"
        subtitle="Community threat density overlay"
        badge={<MapPin className="h-4 w-4 text-danger" />}
      />

      <div className="relative mt-4 aspect-[16/10] min-h-[240px] overflow-hidden rounded-xl border border-pulse-border bg-pulse-black/60">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,69,0,0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,69,0,0.03) 1px, transparent 1px)
            `,
            backgroundSize: '24px 24px',
          }}
        />

        {data.map((zone, i) => (
          <motion.div
            key={zone.name}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="absolute"
            style={{ left: `${zone.x}%`, top: `${zone.y}%`, transform: 'translate(-50%, -50%)' }}
          >
            <div
              className={cn(
                'relative flex flex-col items-center',
                zone.threats >= 10 && 'animate-pulse',
              )}
            >
              <div
                className={cn(
                  'rounded-full border-2',
                  zone.threats >= 10
                    ? 'h-16 w-16 border-danger/50 bg-danger/20 shadow-[0_0_24px_rgba(239,68,68,0.4)]'
                    : zone.threats >= 7
                      ? 'h-12 w-12 border-reddit/50 bg-reddit-soft'
                      : 'h-8 w-8 border-pulse-border bg-pulse-elevated/80',
                )}
              />
              <span className="mt-1 whitespace-nowrap rounded bg-pulse-card/90 px-2 py-0.5 text-[10px] font-medium text-pulse-white backdrop-blur-sm">
                {zone.name}
              </span>
              <span className="text-[10px] font-bold text-danger">{zone.threats} threats</span>
            </div>
          </motion.div>
        ))}

        <div className="absolute bottom-3 left-3 rounded-lg border border-pulse-border bg-pulse-card/80 px-3 py-2 text-[10px] backdrop-blur-sm">
          <span className="text-pulse-gray">Heat intensity: </span>
          <span className="text-danger">●</span> High
          <span className="ml-2 text-reddit">●</span> Medium
          <span className="ml-2 text-pulse-gray">●</span> Low
        </div>
      </div>
    </GlassCard>
  )
}
