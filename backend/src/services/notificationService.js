const Notification = require('../models/Notification')
const { getIO } = require('../config/ioRegistry')

const emitToUser = (userId, event, payload) => {
  const io = getIO()
  if (!io) return
  io.to(`user:${userId}`).emit(event, payload)
}

const createNotification = async ({
  userId,
  type = 'system',
  title,
  message,
  link,
  severity = 'medium',
  metadata,
}) => {
  const notification = await Notification.create({
    userId,
    type,
    title,
    message,
    link,
    severity,
    metadata,
  })

  const payload = {
    id: notification._id,
    type,
    title,
    message,
    link,
    severity,
    read: false,
    createdAt: notification.createdAt,
  }

  emitToUser(String(userId), 'notification:new', payload)
  return notification
}

const listForUser = async (userId, { limit = 30, unreadOnly = false } = {}) => {
  const query = { userId }
  if (unreadOnly) query.read = false
  return Notification.find(query).sort({ createdAt: -1 }).limit(limit).lean()
}

const markRead = async (userId, notificationId) => {
  return Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { read: true },
    { returnDocument: 'after' },
  ).lean()
}

const markAllRead = async (userId) => {
  await Notification.updateMany({ userId, read: false }, { read: true })
  return { success: true }
}

const notifyModerators = async (userIds, payload) => {
  const results = []
  for (const userId of userIds) {
    results.push(await createNotification({ userId, ...payload }))
  }
  return results
}

module.exports = {
  createNotification,
  listForUser,
  markRead,
  markAllRead,
  notifyModerators,
}
