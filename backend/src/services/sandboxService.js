const SandboxSubreddit = require('../models/SandboxSubreddit')
const SandboxUser = require('../models/SandboxUser')
const SandboxPost = require('../models/SandboxPost')
const { runModerationPipeline } = require('./moderationPipelineService')
const { updateReputationFromAction } = require('./reputationService')
const { getIO } = require('../config/ioRegistry')
const { newId } = require('../utils/ids')
const { createAuditLog } = require('./auditService')
const { isPostingAllowed } = require('./lockdownStateService')

const emitSandbox = (event, payload) => {
  const io = getIO()
  if (!io) return
  io.to('threat-dashboard').emit(event, { ...payload, timestamp: new Date().toISOString() })
}

const createSubreddit = async ({ name, description }) => {
  const sandboxId = newId('sb')
  const sub = await SandboxSubreddit.findOneAndUpdate(
    { name },
    { sandboxId, name, description: description || `Sandbox community ${name}` },
    { upsert: true, returnDocument: 'after' },
  ).lean()
  emitSandbox('sandbox:subreddit-created', sub)
  return sub
}

const createUser = async ({ username, subreddit }) => {
  const userId = newId('su')
  const user = await SandboxUser.findOneAndUpdate(
    { username },
    { userId, username, subreddit: subreddit || 'r/sandbox' },
    { upsert: true, returnDocument: 'after' },
  ).lean()
  emitSandbox('sandbox:user-created', user)
  return user
}

const createPost = async ({ subreddit, author, title, body }) => {
  const allowed = await isPostingAllowed(subreddit)
  if (!allowed) {
    const err = new Error('Posting is frozen — lockdown active on this subreddit')
    err.statusCode = 423
    throw err
  }
  const postId = newId('sp')
  let analysis = null
  if (body) {
    const { analysis: a } = await runModerationPipeline({
      commentText: `${title} ${body}`,
      subreddit,
      username: author,
      redditMeta: { source: 'sandbox' },
    })
    analysis = a
  }
  const post = await SandboxPost.create({ postId, subreddit, author, title, body, analysis })
  emitSandbox('sandbox:post-created', post.toObject())
  return post.toObject()
}

const addComment = async ({ postId, author, body }) => {
  const post = await SandboxPost.findOne({ postId })
  if (!post) {
    const err = new Error('Post not found')
    err.statusCode = 404
    throw err
  }

  const allowed = await isPostingAllowed(post.subreddit)
  if (!allowed) {
    const err = new Error('Comments disabled — lockdown active on this subreddit')
    err.statusCode = 423
    throw err
  }

  const { analysis, log } = await runModerationPipeline({
    commentText: body,
    subreddit: post.subreddit,
    username: author,
    redditMeta: { source: 'sandbox', postId },
  })

  const comment = {
    commentId: newId('sc'),
    author,
    body,
    analysis: { ...analysis, logId: log._id },
    moderationAction: analysis.recommendedAction,
    createdAt: new Date(),
  }

  post.comments.push(comment)
  await post.save()

  await updateReputationFromAction({
    username: author,
    subreddit: post.subreddit,
    action: analysis.recommendedAction,
    riskScore: analysis.riskScore,
  })

  emitSandbox('sandbox:comment-created', { postId, comment })
  return { post: post.toObject(), comment }
}

const moderateSandboxUser = async ({ username, action, reason, moderatorId = 'mod_1' }) => {
  const user = await SandboxUser.findOneAndUpdate(
    { username },
    {
      status: action === 'ban' ? 'banned' : action === 'mute' ? 'muted' : action === 'warn' ? 'warned' : 'active',
      $push: {
        moderationHistory: {
          action,
          reason: reason || `${action} by moderator`,
          moderatorId,
          at: new Date(),
        },
      },
    },
    { returnDocument: 'after' },
  ).lean()

  if (!user) {
    const err = new Error('Sandbox user not found')
    err.statusCode = 404
    throw err
  }

  await createAuditLog({
    entityType: 'sandbox_user',
    entityId: username,
    action: `sandbox_${action}`,
    actorId: moderatorId,
    actorName: 'Moderator',
    subreddit: user?.subreddit,
    message: reason,
  })

  emitSandbox('sandbox:moderation-action', { username, action })
  return user
}

const getSandboxState = async () => {
  const [subreddits, users, posts] = await Promise.all([
    SandboxSubreddit.find().sort({ createdAt: -1 }).limit(20).lean(),
    SandboxUser.find().sort({ updatedAt: -1 }).limit(30).lean(),
    SandboxPost.find().sort({ createdAt: -1 }).limit(15).lean(),
  ])
  return { subreddits, users, posts }
}

module.exports = {
  createSubreddit,
  createUser,
  createPost,
  addComment,
  moderateSandboxUser,
  getSandboxState,
}
