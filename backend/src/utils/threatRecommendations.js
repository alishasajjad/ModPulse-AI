const MODERATOR_ACTIONS = [
  'Lock Thread',
  'Enable Slow Mode',
  'Ban User',
  'Remove Content',
  'Alert Moderators',
  'Shadowban User',
  'Network Ban',
  'Escalate to Admin',
]

/**
 * Automated moderator recommendations from threat context.
 */
const getModeratorRecommendation = ({
  severity = 'Moderate',
  threatType = 'general',
  coordinated = false,
  raidActive = false,
}) => {
  if (raidActive || severity === 'Critical') {
    return coordinated ? ['Lock Thread', 'Enable Slow Mode', 'Alert Moderators'] : ['Alert Moderators', 'Lock Thread', 'Ban User']
  }

  if (severity === 'Severe') {
    if (threatType === 'spam' || threatType === 'coordinated_spam') {
      return ['Remove Content', 'Network Ban', 'Alert Moderators']
    }
    if (threatType === 'harassment' || threatType === 'abuse') {
      return ['Ban User', 'Remove Content', 'Alert Moderators']
    }
    return ['Remove Content', 'Alert Moderators', 'Enable Slow Mode']
  }

  if (severity === 'High') {
    if (threatType === 'spam') return ['Remove Content', 'Shadowban User', 'Alert Moderators']
    return ['Alert Moderators', 'Remove Content', 'Enable Slow Mode']
  }

  if (severity === 'Moderate') {
    return ['Alert Moderators', 'Enable Slow Mode']
  }

  return ['Alert Moderators']
}

module.exports = { MODERATOR_ACTIONS, getModeratorRecommendation }
