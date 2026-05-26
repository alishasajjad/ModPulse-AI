const crypto = require('crypto')
const { calculateRiskScore } = require('../utils/riskScore')
const { getRecommendedAction } = require('../utils/recommendation')
const { buildExplanation } = require('../utils/commentExplanation')
const { analyzeWithHuggingFace } = require('./providers/huggingfaceProvider')
const { analyzeWithHeuristics } = require('./providers/heuristicProvider')
const cache = require('../utils/memoryCache')

const ANALYSIS_CACHE_TTL = 120_000

const hashText = (text) =>
  crypto.createHash('sha256').update(String(text).slice(0, 2000)).digest('hex')

/**
 * HuggingFace Toxic-BERT primary → heuristic fallback. No Google Perspective API.
 */
const analyzeComment = async (commentText) => {
  const cacheKey = `mod:${hashText(commentText)}`
  const raw = await cache.wrap(cacheKey, ANALYSIS_CACHE_TTL, () =>
    resolveProviderAnalysis(commentText),
  )

  const riskScore = calculateRiskScore({
    toxicityScore: raw.toxicityScore,
    spamProbability: raw.spamProbability,
    aggressionLevel: raw.aggressionLevel,
  })

  const recommendedAction = getRecommendedAction({
    toxicityScore: raw.toxicityScore,
    spamProbability: raw.spamProbability,
    aggressionLevel: raw.aggressionLevel,
    riskScore,
  })

  const explanation = buildExplanation({
    commentText,
    toxicityScore: raw.toxicityScore,
    spamProbability: raw.spamProbability,
    aggressionLevel: raw.aggressionLevel,
    provider: raw.provider,
  })

  return {
    commentText,
    toxicityScore: raw.toxicityScore,
    spamProbability: raw.spamProbability,
    aggressionLevel: raw.aggressionLevel,
    sentiment: raw.sentiment,
    riskScore,
    recommendedAction,
    analysisProvider: raw.provider,
    ...explanation,
  }
}

const resolveProviderAnalysis = async (commentText) => {
  const hf = await analyzeWithHuggingFace(commentText)
  if (hf) return hf

  console.log('[AI] HuggingFace unavailable, using heuristic moderation')
  return analyzeWithHeuristics(commentText)
}

module.exports = { analyzeComment }
