/**
 * AI-style threat narrative summaries from aggregated signals.
 */
const generateThreatSummary = ({
  threatLevel,
  severity,
  activeRaids,
  spamCampaigns,
  suspiciousUsers,
  liveIncidents,
  subreddit = 'all',
}) => {
  const parts = []

  parts.push(
    `Threat intelligence scan for ${subreddit} indicates a **${severity}** threat posture with an overall threat level of ${threatLevel}/100.`,
  )

  if (activeRaids > 0) {
    parts.push(
      `${activeRaids} active raid attempt${activeRaids > 1 ? 's' : ''} detected — coordinated inbound traffic patterns match known raid templates.`,
    )
  }

  if (spamCampaigns > 0) {
    parts.push(
      `${spamCampaigns} coordinated spam campaign${spamCampaigns > 1 ? 's' : ''} operating across multiple subreddits with linked account clusters.`,
    )
  }

  if (suspiciousUsers > 100) {
    parts.push(
      `${suspiciousUsers} suspicious accounts flagged for anomalous posting velocity, bot-like timing, or repeat violations.`,
    )
  } else if (suspiciousUsers > 0) {
    parts.push(`${suspiciousUsers} suspicious users under active monitoring.`)
  }

  if (liveIncidents > 15) {
    parts.push(
      `${liveIncidents} live incidents require moderator attention — recommend elevated auto-mod thresholds.`,
    )
  } else if (liveIncidents === 0) {
    parts.push('No critical live incidents at this time — standard monitoring posture maintained.')
  }

  return parts.join(' ')
}

const generateAlertExplanation = (alert) => {
  const templates = {
    raid: `${alert.metadata?.participantCount || 'Multiple'} accounts posting inflammatory content within a compressed time window. Pattern matches raid template ${alert.metadata?.patternTemplate || '#RAID-UNKNOWN'}.`,
    spam: `Spam cluster with ${alert.metadata?.accountCount || 'linked'} accounts. Duplicate content detected across ${alert.metadata?.postCount || 'multiple'} posts.`,
    bot: `Posting velocity ${alert.metadata?.velocityPercent || 340}% above baseline. Bot-like timing signatures identified.`,
    harassment: `Targeted harassment campaign affecting ${alert.metadata?.targetCount || 'multiple'} users. Cross-subreddit coordination possible.`,
    'mass-report': `${alert.metadata?.reportCount || 'Mass'} false reports against moderator accounts in a short interval.`,
    instability: `Toxicity velocity spike (+${alert.metadata?.velocityPercent || 280}%). Thread lock recommended within 15 minutes.`,
    suspicious: `${alert.metadata?.clusterSize || 'Several'} accounts with shared behavioral fingerprints.`,
    coordinated_attack: 'Multi-vector coordinated attack detected across posts, comments, and votes.',
    toxicity_spike: 'Sudden toxicity spike exceeding 7-day rolling average by significant margin.',
  }

  return templates[alert.type] || alert.explanation || 'Automated threat pattern detected by ModPulse AI.'
}

module.exports = { generateThreatSummary, generateAlertExplanation }
