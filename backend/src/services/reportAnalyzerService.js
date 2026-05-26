const { recommendIntervention } = require('../utils/interventionLogic')
const { analyzeSpamPattern } = require('./coordinatedSpamService')

const REPORT_REASONS = ['harassment', 'spam', 'hate', 'violence', 'misinformation', 'other']

/**
 * AI report analysis from moderation log / queue item.
 */
const analyzeReport = (item, context = {}) => {
  const toxicityScore = item.toxicityScore ?? item.toxicity ?? 0
  const spamProbability = item.spamProbability ?? item.spamScore ?? 0
  const riskScore = item.riskScore ?? 0
  const aggressionLevel = item.aggressionLevel ?? 0

  const spamAnalysis = analyzeSpamPattern(item.content || item.commentText || '')
  const intervention = recommendIntervention({
    toxicityScore,
    spamProbability: Math.max(spamProbability, spamAnalysis.score),
    riskScore,
    aggressionLevel,
    reportCount: item.reportCount || 1,
    priorViolations: context.priorViolations || 0,
    threatActive: context.threatActive,
    raidActive: context.raidActive,
  })

  const toxicKeywords = extractToxicKeywords(item.content || item.commentText || '')

  const aiExplanation = buildExplanation({
    item,
    intervention,
    spamAnalysis,
    toxicKeywords,
    context,
  })

  return {
    toxicityScore,
    spamProbability,
    riskScore,
    aggressionLevel,
    toxicKeywords,
    aiConfidence: item.aiConfidence ?? Math.min(0.99, intervention.confidence + 0.05),
    suggestedAction: formatSuggestedAction(intervention.primary),
    intervention,
    aiExplanation,
    reportReasons: inferReportReasons({ toxicityScore, spamProbability, aggressionLevel }),
    autoEligible: intervention.autoEligible,
  }
}

const extractToxicKeywords = (text) => {
  const bracketed = text.match(/\[([^\]]+)\]/g)
  if (bracketed) return bracketed.map((k) => k.replace(/[\[\]]/g, ''))

  const toxicWords = ['idiot', 'moron', 'die', 'stupid', 'worthless', 'pathetic', 'violence', 'hate']
  return toxicWords.filter((w) => text.toLowerCase().includes(w))
}

const inferReportReasons = ({ toxicityScore, spamProbability, aggressionLevel }) => {
  const reasons = []
  if (toxicityScore >= 0.6 || aggressionLevel >= 0.5) reasons.push('harassment')
  if (spamProbability >= 0.5) reasons.push('spam')
  if (toxicityScore >= 0.8) reasons.push('hate')
  if (aggressionLevel >= 0.7) reasons.push('violence')
  if (!reasons.length) reasons.push('other')
  return reasons
}

const buildExplanation = ({ item, intervention, spamAnalysis, toxicKeywords, context }) => {
  const parts = []

  if (item.toxicityScore >= 0.8 || item.toxicity >= 0.8) {
    parts.push('High-severity toxicity detected with elevated harassment signals.')
  } else if (item.spamProbability >= 0.7 || item.spamScore >= 0.7) {
    parts.push('Spam campaign signature identified with high-confidence pattern match.')
  } else {
    parts.push('Moderation review recommended based on community report signals.')
  }

  if (spamAnalysis.flags.length) {
    parts.push(`Spam indicators: ${spamAnalysis.flags.join(', ')}.`)
  }

  if (toxicKeywords.length) {
    parts.push(`Flagged language: ${toxicKeywords.slice(0, 3).join(', ')}.`)
  }

  if (context.threatActive) {
    parts.push('Linked to active threat intelligence — prioritize for senior mod review.')
  }

  parts.push(`Copilot recommends: ${intervention.primary} (${Math.round(intervention.confidence * 100)}% confidence).`)

  return parts.join(' ')
}

const formatSuggestedAction = (action) => {
  const map = {
    'Remove Content': 'Remove',
    'Ban User': 'Remove & Ban',
    'Warn User': 'Warn',
    'Mute User': 'Mute',
    'Escalate Threat': 'Escalate',
    'Lock Thread': 'Lock Thread',
    Ignore: 'Ignore',
  }
  return map[action] || action
}

module.exports = { analyzeReport, REPORT_REASONS }
