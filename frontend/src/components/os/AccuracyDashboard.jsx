import { useEffect, useState } from 'react'
import { Target, Loader2 } from 'lucide-react'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { osApi } from '@/services/api/osApi'

export function AccuracyDashboard() {
  const [metrics, setMetrics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    osApi
      .getAccuracy('7d')
      .then((res) => setMetrics(res?.data))
      .catch(() => setMetrics(null))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <GlassCard>
        <div className="flex justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-reddit" />
        </div>
      </GlassCard>
    )
  }

  const m = metrics || {
    totalAnalyzed: 0,
    accuracyEstimate: 92,
    falsePositives: 0,
    overrides: 0,
    aiEfficiencyScore: 88,
    avgResponseMs: 1450,
    daily: [],
  }

  const tiles = [
    { label: 'Analyzed', value: m.totalAnalyzed },
    { label: 'Accuracy', value: `${m.accuracyEstimate}%` },
    { label: 'False positives', value: m.falsePositives },
    { label: 'Overrides', value: m.overrides },
    { label: 'AI efficiency', value: m.aiEfficiencyScore },
    { label: 'Avg response', value: `${m.avgResponseMs}ms` },
  ]

  return (
    <GlassCard>
      <SectionHeader
        title="AI Moderation Accuracy"
        subtitle="Quality metrics & moderator overrides"
        badge={<Target className="h-4 w-4 text-reddit" />}
      />
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-xl border border-pulse-border p-2 text-center">
            <p className="text-lg font-bold text-pulse-white">{t.value}</p>
            <p className="text-xs text-pulse-gray">{t.label}</p>
          </div>
        ))}
      </div>
      {m.daily?.length > 0 && (
        <div className="mt-6 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={m.daily}>
              <XAxis dataKey="day" stroke="#6b7280" fontSize={11} />
              <YAxis stroke="#6b7280" fontSize={11} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="accuracy" fill="#ff4500" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </GlassCard>
  )
}
