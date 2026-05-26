const alertActionService = require('../services/alertActionService')

const patchAlert = async (req, res) => {
  const { alertId } = req.params
  const result = await alertActionService.updateAlert({
    alertId,
    action: req.body.action,
    moderatorId: req.body.moderatorId,
    moderatorName: req.body.moderatorName,
    notes: req.body.notes,
    assignedModerator: req.body.assignedModerator,
  })

  res.json({
    success: true,
    message: `Alert ${req.body.action} recorded`,
    data: result,
  })
}

const getIncident = async (req, res) => {
  const data = await alertActionService.getIncidentDetails(req.params.alertId)
  res.json({ success: true, data })
}

const listAlerts = async (req, res) => {
  const data = await alertActionService.listAlerts({
    subreddit: req.query.subreddit || 'all',
    status: req.query.status,
    severity: req.query.severity,
    type: req.query.type,
    limit: parseInt(req.query.limit, 10) || 30,
  })
  res.json({ success: true, data })
}

module.exports = { patchAlert, getIncident, listAlerts }
