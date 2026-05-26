const ToxicityTimeline = require('../models/ToxicityTimeline')
const { generateWorkloadHeatmap, generateToxicityHeatmap } = require('../utils/heatmapGenerator')
const { buildRiskTimeline } = require('../utils/timelineCalculations')

const getHeatmaps = async (logs, { subreddit, range }) => {
  const stored = await ToxicityTimeline.find(
    subreddit !== 'all' ? { subreddit } : {},
  )
    .sort({ timestamp: -1 })
    .limit(50)
    .lean()

  const toxicityTimeline = buildRiskTimeline(logs, range)
  const toxicityHeatmap = generateToxicityHeatmap(logs)
  const workloadHeatmap = generateWorkloadHeatmap(
    logs.map((l) => ({ createdAt: l.createdAt, intensity: Math.round(l.toxicityScore * 10) })),
  )

  const communityRiskTimeline = stored.length
    ? stored.slice(0, 7).map((s) => ({
        time: s.periodLabel,
        risk: s.risk ?? s.intensity,
        toxicity: s.toxicity,
        health: 100 - (s.risk ?? 30),
      }))
    : toxicityTimeline.map((t) => ({
        time: t.date,
        risk: t.risk,
        toxicity: t.toxicity,
        health: 100 - t.toxicity,
      }))

  return {
    subreddit,
    range,
    toxicityHeatmapTimeline: toxicityTimeline,
    toxicityHeatmap,
    workloadHeatmap,
    communityRiskTimeline,
    charts: {
      toxicityTimeline,
      toxicityHeatmap,
      workloadHeatmap,
      communityRiskTimeline,
    },
  }
}

module.exports = { getHeatmaps }
