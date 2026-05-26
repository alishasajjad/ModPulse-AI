const formatSubreddit = (name) => {
  if (!name) return 'r/unknown'
  const clean = String(name).replace(/^\/?r\//, '').trim()
  return `r/${clean}`
}

const formatUsername = (name) => {
  if (!name) return null
  const clean = String(name).replace(/^u\//, '').trim()
  return clean.startsWith('u/') ? clean : `u/${clean}`
}

/**
 * Normalize Devvit trigger payloads into ModPulse event shape.
 */
const normalizeRedditEvent = (raw = {}) => {
  const eventType = raw.eventType || raw.type || 'unknown'
  const subreddit = formatSubreddit(
    raw.subreddit?.name ||
      raw.subreddit?.displayName ||
      raw.subredditName ||
      raw.subreddit,
  )

  const comment = raw.comment || raw.commentData
  const post = raw.post || raw.postData
  const author = raw.author || raw.user || {}

  const commentId = comment?.id || raw.commentId
  const postId = post?.id || raw.postId
  const eventId =
    raw.eventId ||
    raw.id ||
    `${eventType}:${subreddit}:${commentId || postId || Date.now()}`

  let contentText = raw.body || raw.text || ''
  let contentKind = 'unknown'

  if (comment) {
    contentKind = 'comment'
    contentText = comment.body || comment.text || contentText
  } else if (post) {
    contentKind = 'post'
    contentText = [post.title, post.body || post.selftext].filter(Boolean).join('\n\n')
  }

  if (raw.reportReason || raw.reason) {
    contentKind = 'report'
  }

  return {
    eventId: String(eventId),
    eventType,
    subreddit,
    subredditId: raw.subreddit?.id || raw.subredditId,
    contentKind,
    contentText: String(contentText || '').trim(),
    username: formatUsername(author.name || author.username || raw.username),
    authorId: author.id || raw.authorId,
    commentId,
    postId,
    reportReason: raw.reportReason || raw.reason,
    modAction: raw.modAction || raw.action,
    modActionTarget: raw.target,
    isModerator: Boolean(raw.isModerator),
    permalink: comment?.permalink || post?.permalink || raw.permalink,
    createdAt: raw.createdAt || new Date().toISOString(),
    rawPayload: raw,
  }
}

module.exports = { normalizeRedditEvent, formatSubreddit, formatUsername }
