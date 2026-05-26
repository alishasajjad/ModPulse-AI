/**
 * Map Devvit trigger request bodies to ModPulse event payloads.
 */

const mapTriggerToEvent = (triggerName, body = {}) => {
  const subreddit = body.subreddit || body.subredditName
  const base = {
    eventType: triggerName,
    subreddit,
    createdAt: new Date().toISOString(),
  }

  if (body.comment) {
    return {
      ...base,
      eventId: `${triggerName}:${body.comment.id}`,
      comment: body.comment,
      author: body.author,
      post: body.post,
      reportReason: body.reason || body.reportReason,
    }
  }

  if (body.post) {
    return {
      ...base,
      eventId: `${triggerName}:${body.post.id}`,
      post: body.post,
      author: body.author,
      reportReason: body.reason || body.reportReason,
    }
  }

  if (body.modAction || body.action) {
    return {
      ...base,
      eventId: `${triggerName}:${body.modAction?.id || body.action?.id || Date.now()}`,
      modAction: body.modAction || body.action,
      target: body.target,
      author: body.author || body.moderator,
      isModerator: true,
    }
  }

  if (triggerName === 'onAppInstall' || triggerName === 'onAppUpgrade') {
    return {
      ...base,
      eventId: `${triggerName}:${subreddit?.name || subreddit?.id || Date.now()}`,
      installer: body.installer,
      settings: body.settings,
    }
  }

  return {
    ...base,
    eventId: `${triggerName}:${Date.now()}`,
    ...body,
  }
}

module.exports = { mapTriggerToEvent }
