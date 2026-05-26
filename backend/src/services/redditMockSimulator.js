const { newId } = require('../utils/ids')
const { enqueueRedditEvent } = require('./redditEventQueue')

const MOCK_SUBREDDITS = ['r/gaming', 'r/technology', 'r/worldnews', 'r/AskReddit']

const TOXIC_SAMPLES = [
  'You are all worthless idiots and nobody wants you here.',
  'GUARANTEED crypto returns DM me now 🚀🚀🚀',
  'I hope something bad happens to people like you.',
]

const POSITIVE_SAMPLES = [
  'Thanks for sharing this guide, really helpful!',
  'Great discussion, learned a lot from this thread.',
]

const buildMockCommentEvent = (subreddit, index = 0) => {
  const toxic = index % 3 === 0
  const body = toxic ? TOXIC_SAMPLES[index % TOXIC_SAMPLES.length] : POSITIVE_SAMPLES[index % 2]
  const commentId = `t3_mock_${newId('c').slice(0, 8)}`
  return {
    eventType: 'onCommentCreate',
    eventId: `mock-comment-${commentId}`,
    subreddit: { name: subreddit.replace(/^r\//, '') },
    comment: { id: commentId, body, permalink: `/r/${subreddit}/comments/${commentId}` },
    author: { name: toxic ? 'toxic_user_99' : 'helpful_user_12', id: `u_${index}` },
    createdAt: new Date().toISOString(),
  }
}

const buildMockPostEvent = (subreddit) => ({
  eventType: 'onPostSubmit',
  eventId: `mock-post-${newId('p')}`,
  subreddit: { name: subreddit.replace(/^r\//, '') },
  post: {
    id: `t3_post_${Date.now()}`,
    title: 'Breaking: coordinated spam wave detected',
    body: 'Multiple accounts posting duplicate crypto links across threads.',
  },
  author: { name: 'spam_network_bot', id: 'u_spam' },
})

const buildMockReportEvent = (subreddit) => ({
  eventType: 'onCommentReport',
  eventId: `mock-report-${newId('r')}`,
  subreddit: { name: subreddit.replace(/^r\//, '') },
  comment: { id: `t1_report_${Date.now()}`, body: TOXIC_SAMPLES[2] },
  author: { name: 'reported_user', id: 'u_bad' },
  reportReason: 'harassment',
})

const buildMockModActionEvent = (subreddit) => ({
  eventType: 'onModAction',
  eventId: `mock-mod-${newId('m')}`,
  subreddit: { name: subreddit.replace(/^r\//, '') },
  modAction: 'remove',
  target: { type: 'comment', id: `t1_${Date.now()}` },
  author: { name: 'AutoModerator', id: 'u_automod' },
  isModerator: true,
})

const simulateBatch = async ({ subreddit = 'r/gaming', count = 5, types = ['comment'] } = {}) => {
  const events = []
  for (let i = 0; i < count; i++) {
    if (types.includes('comment')) events.push(buildMockCommentEvent(subreddit, i))
    if (types.includes('post') && i === 0) events.push(buildMockPostEvent(subreddit))
    if (types.includes('report') && i === 1) events.push(buildMockReportEvent(subreddit))
    if (types.includes('mod') && i === 2) events.push(buildMockModActionEvent(subreddit))
  }

  for (const ev of events) {
    enqueueRedditEvent({ eventId: ev.eventId, payload: ev })
  }

  return { queued: events.length, subreddit, events: events.map((e) => e.eventId) }
}

module.exports = {
  simulateBatch,
  buildMockCommentEvent,
  buildMockPostEvent,
  buildMockReportEvent,
  buildMockModActionEvent,
  MOCK_SUBREDDITS,
}
