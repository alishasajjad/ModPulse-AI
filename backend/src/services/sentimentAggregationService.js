const SENTIMENT_WEIGHTS = { positive: 1, neutral: 0.5, negative: 0 }

/**
 * Aggregates sentiment from moderation log documents.
 */
const aggregateSentiment = (logs) => {
  if (!logs.length) {
    return {
      positive: 0,
      neutral: 0,
      negative: 0,
      positiveRatio: 0,
      negativeRatio: 0,
      overallSentimentScore: 50,
      sentimentLabel: 'neutral',
    }
  }

  const counts = { positive: 0, neutral: 0, negative: 0 }
  logs.forEach((log) => {
    const s = log.sentiment || 'neutral'
    if (counts[s] !== undefined) counts[s] += 1
    else counts.neutral += 1
  })

  const total = logs.length
  const positiveRatio = counts.positive / total
  const negativeRatio = counts.negative / total
  const neutralRatio = counts.neutral / total

  const weighted =
    (counts.positive * SENTIMENT_WEIGHTS.positive +
      counts.neutral * SENTIMENT_WEIGHTS.neutral +
      counts.negative * SENTIMENT_WEIGHTS.negative) /
    total

  const overallSentimentScore = Math.round(weighted * 100 * 10) / 10

  let sentimentLabel = 'neutral'
  if (positiveRatio > 0.5) sentimentLabel = 'positive'
  else if (negativeRatio > 0.4) sentimentLabel = 'negative'
  else if (positiveRatio > 0.3 && negativeRatio > 0.25) sentimentLabel = 'mixed'

  return {
    counts,
    positiveRatio: round(positiveRatio),
    negativeRatio: round(negativeRatio),
    neutralRatio: round(neutralRatio),
    overallSentimentScore,
    sentimentLabel,
  }
}

/**
 * NLP-style emotional summary from aggregated scores.
 */
const generateEmotionalSummary = ({
  sentiment,
  avgToxicity,
  avgSpam,
  avgAggression,
  heatedCount,
  mood,
  healthScore,
}) => {
  const parts = []

  parts.push(
    `Community emotional analysis indicates a ${sentiment.sentimentLabel} overall tone with a sentiment score of ${sentiment.overallSentimentScore}/100.`,
  )

  if (avgToxicity >= 0.5) {
    parts.push(
      `Toxicity levels are elevated (avg ${(avgToxicity * 100).toFixed(1)}%), suggesting heightened conflict in discussions.`,
    )
  } else if (avgToxicity < 0.2) {
    parts.push('Toxicity remains low, indicating generally respectful discourse.')
  }

  if (avgSpam >= 0.4) {
    parts.push(
      `Spam activity is significant (${(avgSpam * 100).toFixed(1)}%), with coordinated promotion patterns detected.`,
    )
  }

  if (heatedCount >= 5) {
    parts.push(
      `${heatedCount} heated discussion threads require moderator attention to prevent escalation.`,
    )
  }

  parts.push(
    `Current community mood is classified as **${mood}** with a health score of ${healthScore}/100.`,
  )

  return parts.join(' ')
}

const round = (n) => Math.round(n * 1000) / 1000

module.exports = { aggregateSentiment, generateEmotionalSummary }
