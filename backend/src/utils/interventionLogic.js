const COPILOT_ACTIONS = [
  'Remove Content',
  'Warn User',
  'Mute User',
  'Ban User',
  'Enable Slow Mode',
  'Lock Thread',
  'Escalate Threat',
  'Escalate Case',
  'Ignore',
  'Ignore Report',
  'Approve Content',
  'Batch Ban',
  'Enable Auto-Remove',
]

/**
 * Maps analysis signals to recommended copilot action.
 */
const recommendIntervention = ({
  toxicityScore = 0,
  spamProbability = 0,
  riskScore = 0,
  aggressionLevel = 0,
  reportCount = 1,
  priorViolations = 0,
  threatActive = false,
  raidActive = false,
}) => {
  if (raidActive || (threatActive && riskScore >= 85)) {
    return {
      primary: 'Lock Thread',
      secondary: ['Enable Slow Mode', 'Escalate Threat', 'Alert Moderators'],
      confidence: 0.94,
      autoEligible: true,
    }
  }

  if (spamProbability >= 0.85 || riskScore >= 80 && spamProbability >= 0.6) {
    return {
      primary: priorViolations >= 3 ? 'Ban User' : 'Remove Content',
      secondary: ['Enable Auto-Remove', 'Mute User'],
      confidence: 0.92,
      autoEligible: spamProbability >= 0.9,
    }
  }

  if (toxicityScore >= 0.85 || aggressionLevel >= 0.8 || riskScore >= 85) {
    return {
      primary: priorViolations >= 2 ? 'Ban User' : 'Remove Content',
      secondary: ['Escalate Threat', 'Warn User'],
      confidence: 0.9,
      autoEligible: toxicityScore >= 0.9,
    }
  }

  if (toxicityScore >= 0.55 || riskScore >= 55) {
    return {
      primary: 'Warn User',
      secondary: ['Remove Content', 'Mute User'],
      confidence: 0.82,
      autoEligible: false,
    }
  }

  if (spamProbability >= 0.5) {
    return {
      primary: 'Remove Content',
      secondary: ['Mute User'],
      confidence: 0.78,
      autoEligible: spamProbability >= 0.75,
    }
  }

  return {
    primary: 'Ignore',
    secondary: [],
    confidence: 0.7,
    autoEligible: false,
  }
}

module.exports = { COPILOT_ACTIONS, recommendIntervention }
