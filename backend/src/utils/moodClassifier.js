const MOODS = ['Calm', 'Active', 'Heated', 'Toxic', 'Critical']

/**
 * Classifies community mood from aggregated moderation signals.
 */
const classifyCommunityMood = ({
  avgToxicity = 0,
  avgSpam = 0,
  avgAggression = 0,
  avgRisk = 0,
  activityLevel = 0, // 0–1 normalized
  heatedDiscussionCount = 0,
  criticalAlertCount = 0,
}) => {
  if (criticalAlertCount >= 3 || avgRisk >= 75 || avgToxicity >= 0.75) {
    return { mood: 'Critical', severity: 'critical', confidence: 0.92 }
  }

  if (avgToxicity >= 0.5 || avgAggression >= 0.55 || heatedDiscussionCount >= 8) {
    return { mood: 'Toxic', severity: 'high', confidence: 0.88 }
  }

  if (heatedDiscussionCount >= 4 || avgToxicity >= 0.35 || avgRisk >= 50) {
    return { mood: 'Heated', severity: 'medium', confidence: 0.84 }
  }

  if (activityLevel >= 0.6 && avgToxicity < 0.3) {
    return { mood: 'Active', severity: 'low', confidence: 0.86 }
  }

  return { mood: 'Calm', severity: 'success', confidence: 0.9 }
}

module.exports = { classifyCommunityMood, MOODS }
