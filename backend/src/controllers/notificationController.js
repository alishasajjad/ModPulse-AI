const notificationService = require('../services/notificationService')

const list = async (req, res) => {
  const data = await notificationService.listForUser(req.user._id, {
    limit: parseInt(req.query.limit, 10) || 30,
    unreadOnly: req.query.unreadOnly === 'true',
  })
  res.json({ success: true, data })
}

const markRead = async (req, res) => {
  const data = await notificationService.markRead(req.user._id, req.params.id)
  res.json({ success: true, data })
}

const markAllRead = async (req, res) => {
  const data = await notificationService.markAllRead(req.user._id)
  res.json({ success: true, data })
}

module.exports = { list, markRead, markAllRead }
