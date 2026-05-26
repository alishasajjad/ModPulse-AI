const SPAM_URL_PATTERN = /https?:\/\/|\.com|crypto|onlyfans|dm me|guaranteed/i
const DUPLICATE_SIMILARITY_THRESHOLD = 0.85

/**
 * Heuristic spam pattern scoring for comment text.
 */
const analyzeSpamPattern = (text) => {
  if (!text) return { score: 0, flags: [] }

  const flags = []
  let score = 0

  if (SPAM_URL_PATTERN.test(text)) {
    flags.push('promotional_link')
    score += 0.35
  }
  if ((text.match(/!/g) || []).length >= 3) {
    flags.push('excessive_punctuation')
    score += 0.15
  }
  if (text.length < 30 && SPAM_URL_PATTERN.test(text)) {
    flags.push('short_spam_burst')
    score += 0.2
  }
  if (/🚀|💰|1000x/i.test(text)) {
    flags.push('scam_keywords')
    score += 0.3
  }

  return { score: Math.min(1, round(score)), flags }
}

/**
 * Detect duplicate / near-duplicate toxic comments in a batch.
 */
const findDuplicateToxicComments = (logs, minToxicity = 0.5) => {
  const toxic = logs.filter((l) => l.toxicityScore >= minToxicity)
  const textMap = {}

  toxic.forEach((log) => {
    const key = normalizeText(log.commentText)
    if (!textMap[key]) textMap[key] = []
    textMap[key].push(log)
  })

  const clusters = Object.entries(textMap)
    .filter(([, group]) => group.length >= 2)
    .map(([text, group]) => ({
      normalizedText: text.slice(0, 80),
      count: group.length,
      usernames: [...new Set(group.map((g) => g.username).filter(Boolean))],
      subreddits: [...new Set(group.map((g) => g.subreddit))],
      avgToxicity: round(group.reduce((s, g) => s + g.toxicityScore, 0) / group.length),
    }))

  return clusters
}

const normalizeText = (text) =>
  (text || '')
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[^\w\s]/g, '')
    .trim()
    .slice(0, 200)

const round = (n) => Math.round(n * 1000) / 1000

module.exports = {
  analyzeSpamPattern,
  findDuplicateToxicComments,
  SPAM_URL_PATTERN,
}
