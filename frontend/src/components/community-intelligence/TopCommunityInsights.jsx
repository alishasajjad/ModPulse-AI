import { motion } from 'framer-motion'
import { ArrowDown, ArrowUp, Flame, Heart, TrendingUp } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { useModPulse } from '@/hooks/useModPulse'
import { topInsights as staticInsights } from '@/data/communityIntelligence'
import { ensureArray, hasInsightSections } from '@/utils/safeData'

export function TopCommunityInsights() {
  const { community } = useModPulse()
  const topInsights = hasInsightSections(community?.topInsights)
    ? community.topInsights
    : staticInsights

  const sections = [
    {
      title: 'Most Improved',
      icon: ArrowUp,
      color: 'text-success',
      data: ensureArray(topInsights.improved),
      render: (item) => (
        <>
          <p className="font-medium text-pulse-white">{item.name}</p>
          <p className="text-xs text-success">
            {item.change} {item.metric}
          </p>
        </>
      ),
    },
    {
      title: 'High Risk',
      icon: ArrowDown,
      color: 'text-danger',
      data: ensureArray(topInsights.highRisk),
      render: (item) => (
        <>
          <p className="font-medium text-pulse-white">{item.name}</p>
          <p className="text-xs text-danger">
            {item.change} {item.metric}
          </p>
        </>
      ),
    },
    {
      title: 'Most Positive',
      icon: Heart,
      color: 'text-success',
      data: ensureArray(topInsights.mostPositive),
      render: (item) => (
        <>
          <p className="font-medium text-pulse-white">{item.name}</p>
          <p className="text-xs text-pulse-silver">{item.sentiment}% sentiment</p>
        </>
      ),
    },
    {
      title: 'Trending Discussions',
      icon: Flame,
      color: 'text-reddit',
      data: ensureArray(topInsights.trending),
      render: (item) => (
        <>
          <p className="font-medium text-pulse-white">{item.name}</p>
          <p className="text-xs text-reddit">
            {item.topic} · {item.growth}
          </p>
        </>
      ),
    },
  ]

  return (
    <GlassCard>
      <SectionHeader
        title="Top Community Insights"
        subtitle="Rankings & trending behavioral changes"
        badge={<TrendingUp className="h-4 w-4 text-violet-400" />}
      />

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {sections.map((section, si) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: si * 0.1 }}
            className="rounded-xl border border-pulse-border bg-pulse-elevated/30 p-4"
          >
            <div className="mb-3 flex items-center gap-2">
              <section.icon className={`h-4 w-4 ${section.color}`} />
              <p className="text-sm font-semibold text-pulse-white">{section.title}</p>
            </div>
            <ul className="space-y-2">
              {section.data.length ? (
                section.data.map((item, i) => (
                  <li
                    key={item.name ?? i}
                    className="flex items-center gap-2 rounded-lg border border-pulse-border/50 bg-pulse-black/30 px-2 py-2"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-violet-500/10 text-[10px] font-bold text-violet-400">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">{section.render(item)}</div>
                  </li>
                ))
              ) : (
                <li className="text-xs text-pulse-gray">No data yet</li>
              )}
            </ul>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  )
}
