const CATEGORY_PATTERNS = [
  { category: 'threat', patterns: [/\b(kill|hurt|destroy|die|kys)\b/i, /\b(watch out|you're dead)\b/i] },
  { category: 'harassment', patterns: [/\b(idiot|moron|worthless|pathetic|loser|hate you)\b/i] },
  { category: 'hate_speech', patterns: [/\b(racist|nazi|subhuman)\b/i] },
  { category: 'spam', patterns: [/\b(crypto|bitcoin|dm me|click here|guaranteed)\b/i, /https?:\/\//i] },
  { category: 'abuse', patterns: [/\b(f+u+c+k|shit|damn you)\b/i] },
  { category: 'profanity', patterns: [/\b(fuck|shit|damn|asshole)\b/i] },
]

const extractHighlightedPhrases = (text) => {
  const phrases = []
  const words = String(text || '').split(/\s+/)
  for (const w of words) {
    const clean = w.replace(/[^\w']/g, '')
    if (!clean || clean.length < 3) continue
    if (/[!@#$%^&*]{2,}/.test(w) || w === w.toUpperCase() && w.length > 3) {
      phrases.push(clean)
    }
  }
  for (const { patterns } of CATEGORY_PATTERNS) {
    for (const p of patterns) {
      const m = String(text || '').match(p)
      if (m?.[0]) phrases.push(m[0].slice(0, 48))
    }
  }
  return [...new Set(phrases)].slice(0, 8)
}

const detectCategory = (text, scores = {}) => {
  for (const { category, patterns } of CATEGORY_PATTERNS) {
    if (patterns.some((p) => p.test(text))) return category
  }
  if ((scores.spamProbability || 0) > 0.6) return 'spam'
  if ((scores.aggressionLevel || 0) > 0.65) return 'threat'
  if ((scores.toxicityScore || 0) > 0.55) return 'harassment'
  return 'abuse'
}

const buildExplanation = ({ commentText, toxicityScore = 0, spamProbability = 0, aggressionLevel = 0, provider = 'heuristic' }) => {
  const category = detectCategory(commentText, { toxicityScore, spamProbability, aggressionLevel })
  const confidence = Math.round(
    Math.max(toxicityScore, spamProbability, aggressionLevel) * 100,
  )
  const highlightedPhrases = extractHighlightedPhrases(commentText)
  const reasonSummary =
    confidence >= 75
      ? `High-confidence ${category.replace('_', ' ')} signal detected in comment content.`
      : confidence >= 45
        ? `Moderate ${category.replace('_', ' ')} indicators present; review recommended.`
        : `Low-risk content with minor ${category.replace('_', ' ')} markers.`

  const aiReasoning = [
    `Provider: ${provider || 'heuristic'}.`,
    `Toxicity ${Math.round(toxicityScore * 100)}%, spam ${Math.round(spamProbability * 100)}%, aggression ${Math.round(aggressionLevel * 100)}%.`,
    highlightedPhrases.length
      ? `Flagged phrases: ${highlightedPhrases.join(', ')}.`
      : 'No specific phrase matches; score driven by aggregate signals.',
    `Category classified as ${category.replace('_', ' ')} based on pattern and score thresholds.`,
  ].join(' ')

  return {
    reasonSummary,
    highlightedPhrases,
    toxicityCategory: category,
    confidence: Math.min(99, Math.max(5, confidence)),
    provider: provider || 'heuristic',
    aiReasoning,
  }
}

module.exports = { buildExplanation, detectCategory, extractHighlightedPhrases }
