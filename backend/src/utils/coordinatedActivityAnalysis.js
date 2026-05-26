/**
 * Detects coordinated activity across users/subreddits in a time window.
 */
const analyzeCoordinatedActivity = (events, windowMs = 300000) => {
  if (!events.length) {
    return { coordinated: false, score: 0, participantCount: 0, clusters: [] }
  }

  const sorted = [...events].sort(
    (a, b) => new Date(a.timestamp || a.createdAt) - new Date(b.timestamp || b.createdAt),
  )

  const clusters = []
  let windowStart = 0
  let windowEvents = []

  const flushWindow = () => {
    if (windowEvents.length < 3) return
    const users = new Set(windowEvents.map((e) => e.username).filter(Boolean))
    const subreddits = new Set(windowEvents.map((e) => e.subreddit).filter(Boolean))
    const avgRisk =
      windowEvents.reduce((s, e) => s + (e.riskScore || e.toxicityScore * 100 || 0), 0) /
      windowEvents.length

    if (users.size >= 3 || windowEvents.length >= 8) {
      clusters.push({
        startAt: windowEvents[0].timestamp || windowEvents[0].createdAt,
        eventCount: windowEvents.length,
        uniqueUsers: users.size,
        subreddits: [...subreddits],
        avgRisk: round(avgRisk),
        coordinated: users.size >= 3 && windowEvents.length >= 5,
      })
    }
  }

  for (let i = 0; i < sorted.length; i++) {
    const t = new Date(sorted[i].timestamp || sorted[i].createdAt).getTime()
    if (!windowEvents.length) {
      windowEvents.push(sorted[i])
      windowStart = t
      continue
    }

    if (t - windowStart <= windowMs) {
      windowEvents.push(sorted[i])
    } else {
      flushWindow()
      windowEvents = [sorted[i]]
      windowStart = t
    }
  }
  flushWindow()

  const coordinatedClusters = clusters.filter((c) => c.coordinated)
  const score = Math.min(
    100,
    coordinatedClusters.length * 25 + clusters.reduce((s, c) => s + c.eventCount, 0),
  )

  return {
    coordinated: coordinatedClusters.length > 0,
    score: round(score),
    participantCount: coordinatedClusters.reduce((s, c) => s + c.uniqueUsers, 0),
    clusters: coordinatedClusters,
  }
}

/**
 * Cross-subreddit mass attack detection.
 */
const detectCrossSubredditAttack = (logs, minSubreddits = 3, windowMs = 600000) => {
  const recent = logs.filter((l) => {
    const age = Date.now() - new Date(l.createdAt).getTime()
    return age <= windowMs
  })

  const byUser = {}
  recent.forEach((l) => {
    if (!l.username) return
    if (!byUser[l.username]) byUser[l.username] = new Set()
    byUser[l.username].add(l.subreddit)
  })

  const attackers = Object.entries(byUser)
    .filter(([, subs]) => subs.size >= minSubreddits)
    .map(([username, subs]) => ({
      username,
      subredditCount: subs.size,
      subreddits: [...subs],
    }))

  return {
    detected: attackers.length > 0,
    attackers,
    count: attackers.length,
  }
}

const round = (n) => Math.round(n * 100) / 100

module.exports = {
  analyzeCoordinatedActivity,
  detectCrossSubredditAttack,
}
