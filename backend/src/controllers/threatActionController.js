const threatActionService = require('../services/threatActionService')

const resolveRaid = async (req, res) => {
  const data = await threatActionService.resolveRaid({
    raidId: req.params.raidId,
    ...req.body,
  })
  res.json({ success: true, message: 'Raid resolved', data })
}

const investigateUser = async (req, res) => {
  const data = await threatActionService.investigateUser(req.body)
  res.json({ success: true, message: 'Investigation opened', data })
}

const blockSpam = async (req, res) => {
  const data = await threatActionService.blockCoordinatedSpam(req.body)
  res.json({ success: true, message: 'Coordinated spam block initiated', data })
}

const addNote = async (req, res) => {
  const data = await threatActionService.addThreatNote(req.body)
  res.json({ success: true, message: 'Note saved', data })
}

const lockdown = async (req, res) => {
  const data = await threatActionService.triggerLockdown(req.body)
  res.json({ success: true, message: 'Lockdown simulation triggered', data })
}

const patchSeverity = async (req, res) => {
  const data = await threatActionService.updateThreatSeverity({
    alertId: req.params.alertId,
    direction: req.body.direction,
    ...req.body,
  })
  res.json({ success: true, message: 'Severity updated', data })
}

module.exports = { resolveRaid, investigateUser, blockSpam, addNote, lockdown, patchSeverity }
