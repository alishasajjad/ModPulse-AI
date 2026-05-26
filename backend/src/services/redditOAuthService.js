const axios = require('axios')
const env = require('../config/env')
const User = require('../models/User')
const ConnectedSubreddit = require('../models/ConnectedSubreddit')

const REDDIT_AUTH = 'https://www.reddit.com/api/v1/authorize'
const REDDIT_TOKEN = 'https://www.reddit.com/api/v1/access_token'
const REDDIT_API = 'https://oauth.reddit.com'

const isConfigured = () => Boolean(env.redditClientId && env.redditClientSecret)

const buildAuthUrl = (userId) => {
  const state = Buffer.from(JSON.stringify({ userId: String(userId), ts: Date.now() })).toString(
    'base64url',
  )
  const params = new URLSearchParams({
    client_id: env.redditClientId,
    response_type: 'code',
    state,
    redirect_uri: env.redditRedirectUri,
    duration: 'permanent',
    scope: 'identity read mysubreddits modposts modflair modmail',
  })
  return `${REDDIT_AUTH}?${params}`
}

const exchangeCode = async (code) => {
  const auth = Buffer.from(`${env.redditClientId}:${env.redditClientSecret}`).toString('base64')
  const { data } = await axios.post(
    REDDIT_TOKEN,
    new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: env.redditRedirectUri,
    }),
    {
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': env.redditUserAgent,
      },
    },
  )
  return data
}

const fetchRedditIdentity = async (accessToken) => {
  const { data } = await axios.get(`${REDDIT_API}/api/v1/me`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'User-Agent': env.redditUserAgent,
    },
  })
  return data
}

const fetchModeratedSubreddits = async (accessToken) => {
  const { data } = await axios.get(`${REDDIT_API}/subreddits/mine/moderator`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'User-Agent': env.redditUserAgent,
    },
    params: { limit: 100 },
  })
  return data?.data?.children || []
}

const connectUserReddit = async (userId, code) => {
  const tokens = await exchangeCode(code)
  const identity = await fetchRedditIdentity(tokens.access_token)

  const user = await User.findById(userId).select('+reddit.accessToken +reddit.refreshToken')
  if (!user) {
    const err = new Error('User not found')
    err.statusCode = 404
    throw err
  }

  user.reddit = {
    id: identity.id,
    username: identity.name,
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    tokenExpiresAt: new Date(Date.now() + (tokens.expires_in || 3600) * 1000),
    scopes: (tokens.scope || '').split(' '),
    connectedAt: new Date(),
  }
  await user.save()

  const subs = await fetchModeratedSubreddits(tokens.access_token)
  for (const child of subs) {
    const d = child.data
    await ConnectedSubreddit.findOneAndUpdate(
      { userId, subreddit: `r/${d.display_name}` },
      {
        userId,
        subreddit: `r/${d.display_name}`,
        subredditId: d.id,
        displayName: d.display_name,
        iconUrl: d.icon_img || d.community_icon,
        subscriberCount: d.subscribers,
        isModerator: true,
        syncEnabled: true,
        lastSyncAt: new Date(),
      },
      { upsert: true, returnDocument: 'after' },
    )
  }

  return { user: user.toSafeJSON(), subredditsConnected: subs.length }
}

const parseState = (state) => {
  try {
    return JSON.parse(Buffer.from(state, 'base64url').toString())
  } catch {
    return null
  }
}

const getConnectedSubreddits = async (userId) => {
  return ConnectedSubreddit.find({ userId }).sort({ subreddit: 1 }).lean()
}

const redditApiGet = async (userId, path, params = {}) => {
  const user = await User.findById(userId).select('+reddit.accessToken')
  if (!user?.reddit?.accessToken) {
    const err = new Error('Reddit account not connected')
    err.statusCode = 400
    throw err
  }

  const { data } = await axios.get(`${REDDIT_API}${path}`, {
    headers: {
      Authorization: `Bearer ${user.reddit.accessToken}`,
      'User-Agent': env.redditUserAgent,
    },
    params,
  })
  return data
}

module.exports = {
  isConfigured,
  buildAuthUrl,
  connectUserReddit,
  parseState,
  getConnectedSubreddits,
  redditApiGet,
}
