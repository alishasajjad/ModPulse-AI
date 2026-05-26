const { detectSpike, detectOutlier } = require('./anomalyDetection')

/**
 * Detect toxicity spikes in timeline data.
 */
const detectToxicitySpike = (timeline, threshold = 2.2) => {
  const values = timeline.map((t) => t.toxicity ?? t.value ?? 0)
  const spike = detectSpike(values, threshold)

  return {
    ...spike,
    detected: spike.isSpike,
    peakValue: spike.current,
    message: spike.isSpike
      ? `Toxicity spike detected (${spike.ratio}x baseline)`
      : 'Toxicity within normal range',
  }
}

/**
 * Detect suspicious activity velocity spike.
 */
const detectActivityVelocitySpike = (activitySeries) => {
  const values = activitySeries.map((a) => a.volume ?? a.count ?? 0)
  return detectSpike(values, 2)
}

module.exports = {
  detectToxicitySpike,
  detectActivityVelocitySpike,
  detectOutlier,
}
