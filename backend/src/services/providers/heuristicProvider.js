/**
 * Local heuristic analysis when external AI APIs are unavailable.
 * Uses keyword patterns, caps ratio, and punctuation signals.
 */

const TOXIC_PATTERNS = [
  /\b(kill yourself|kys|die|worthless|idiot|moron|stupid)\b/i,
  /\b(hate you|go die|pathetic|loser)\b/i,
  /\b(f+u+c+k|shit|damn you)\b/i,
]

const THREAT_PATTERNS = [
  /\b(i will|i'll|gonna)\s+(kill|hurt|destroy|ruin)\b/i,
  /\b(watch out|you're dead|come find)\b/i,
]

const SPAM_PATTERNS = [
  /\b(crypto|bitcoin|ethereum|1000x|guaranteed returns)\b/i,
  /\b(dm me|click here|link in bio|onlyfans|free trial)\b/i,
  /https?:\/\/\S+/i,
  /(.)\1{4,}/,
]

const POSITIVE_PATTERNS = [
  /\b(thank you|thanks|awesome|great post|helpful|appreciate)\b/i,
  /\b(love this|well done|nice work)\b/i,
]

const analyzeWithHeuristics = async (commentText) => {
  const text = commentText.trim()
  const lower = text.toLowerCase()
  const words = lower.split(/\s+/).filter(Boolean)

  let toxicityHits = 0
  let threatHits = 0
  let spamHits = 0
  let positiveHits = 0

  TOXIC_PATTERNS.forEach((p) => {
    if (p.test(text)) toxicityHits += 1
  })
  THREAT_PATTERNS.forEach((p) => {
    if (p.test(text)) threatHits += 1
  })
  SPAM_PATTERNS.forEach((p) => {
    if (p.test(text)) spamHits += 1
  })
  POSITIVE_PATTERNS.forEach((p) => {
    if (p.test(text)) positiveHits += 1
  })

  const capsRatio =
    (text.replace(/[^A-Z]/g, '').length || 0) /
    Math.max(1, text.replace(/[^a-zA-Z]/g, '').length)
  const exclamationDensity = (text.match(/!/g) || []).length / Math.max(1, words.length)

  let toxicityScore = Math.min(1, toxicityHits * 0.35 + capsRatio * 0.2 + exclamationDensity * 0.15)
  let aggressionLevel = Math.min(1, threatHits * 0.4 + toxicityHits * 0.25 + capsRatio * 0.15)
  let spamProbability = Math.min(1, spamHits * 0.4 + (lower.includes('http') ? 0.25 : 0))

  if (words.length < 3 && toxicityScore > 0) {
    toxicityScore = Math.min(1, toxicityScore + 0.1)
  }

  let sentiment = 'neutral'
  if (positiveHits > 0 && toxicityHits === 0 && threatHits === 0) {
    sentiment = 'positive'
  } else if (toxicityScore >= 0.4 || threatHits > 0) {
    sentiment = 'negative'
  }

  return {
    toxicityScore: round(toxicityScore),
    spamProbability: round(spamProbability),
    aggressionLevel: round(aggressionLevel),
    sentiment,
    provider: 'heuristic',
  }
}

const round = (n) => Math.round(n * 1000) / 1000

module.exports = { analyzeWithHeuristics }
