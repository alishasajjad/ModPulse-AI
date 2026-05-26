/**
 * Detects statistical anomalies in time-series activity counts.
 */
const detectSpike = (values, thresholdMultiplier = 2.5) => {
  if (!values.length) return { isSpike: false, ratio: 0, baseline: 0, current: 0 }

  const current = values[values.length - 1]
  const history = values.slice(0, -1)
  const baseline = history.length
    ? history.reduce((a, b) => a + b, 0) / history.length
    : current

  const ratio = baseline > 0 ? current / baseline : current > 0 ? thresholdMultiplier + 1 : 0

  return {
    isSpike: ratio >= thresholdMultiplier,
    ratio: round(ratio),
    baseline: round(baseline),
    current,
  }
}

/**
 * Z-score style anomaly for a single value against a sample.
 */
const detectOutlier = (value, samples) => {
  if (!samples.length) return { isOutlier: false, zScore: 0 }

  const mean = samples.reduce((a, b) => a + b, 0) / samples.length
  const variance = samples.reduce((s, v) => s + (v - mean) ** 2, 0) / samples.length
  const std = Math.sqrt(variance) || 1
  const zScore = (value - mean) / std

  return {
    isOutlier: Math.abs(zScore) >= 2,
    zScore: round(zScore),
    mean: round(mean),
  }
}

/**
 * Posting frequency anomaly (posts per hour vs threshold).
 */
const detectPostingFrequencyAnomaly = (postsPerHour, threshold = 20) => ({
  isAnomaly: postsPerHour >= threshold,
  postsPerHour,
  threshold,
  severity: postsPerHour >= threshold * 2 ? 'critical' : postsPerHour >= threshold ? 'high' : 'low',
})

const round = (n) => Math.round(n * 100) / 100

module.exports = {
  detectSpike,
  detectOutlier,
  detectPostingFrequencyAnomaly,
}
