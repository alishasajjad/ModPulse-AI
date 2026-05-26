const ACTIONS = {
  REMOVE: 'Remove',
  WARN: 'Warn',
  MUTE: 'Mute',
  IGNORE: 'Ignore',
  SAFE: 'Safe',
}

/**
 * Maps analysis scores to a moderation recommendation.
 */
const getRecommendedAction = ({
  toxicityScore = 0,
  spamProbability = 0,
  aggressionLevel = 0,
  riskScore = 0,
}) => {
  if (spamProbability >= 0.75) {
    return ACTIONS.MUTE
  }

  if (toxicityScore >= 0.8 || aggressionLevel >= 0.85 || riskScore >= 80) {
    return ACTIONS.REMOVE
  }

  if (toxicityScore >= 0.55 || aggressionLevel >= 0.6 || riskScore >= 55) {
    return ACTIONS.WARN
  }

  if (spamProbability >= 0.45) {
    return ACTIONS.MUTE
  }

  if (riskScore >= 35 || toxicityScore >= 0.35) {
    return ACTIONS.IGNORE
  }

  return ACTIONS.SAFE
}

module.exports = { getRecommendedAction, ACTIONS }
