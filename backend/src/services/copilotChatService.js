const reputationService = require('./reputationService')
const raidSimulationService = require('./raidSimulationService')
const lockdownStateService = require('./lockdownStateService')
const appealService = require('./appealService')
const { createAuditLog } = require('./auditService')
const { emitCopilotAction } = require('./copilotRealtimeService')

const parseIntent = (message = '') => {
  const m = String(message).toLowerCase().trim()
  if (/high.?risk|risky users|dangerous users/.test(m)) return 'high_risk_users'
  if (/lock.*subreddit|emergency|lockdown/.test(m)) return 'lockdown'
  if (/recent raids|raid history|show raids/.test(m)) return 'recent_raids'
  if (/export|report|download/.test(m)) return 'export_report'
  if (/mute.*toxic|mass mute/.test(m)) return 'mute_toxic'
  if (/start.*raid|simulate.*raid|raid sim/.test(m)) return 'start_raid'
  if (/stop.*raid|end.*sim/.test(m)) return 'stop_raid'
  if (/appeals|pending appeals/.test(m)) return 'appeals'
  if (/help|commands/.test(m)) return 'help'
  return 'unknown'
}

const processCopilotMessage = async ({
  message,
  subreddit = 'r/gaming',
  moderatorId = 'mod_1',
  moderatorName = 'Moderator',
}) => {
  const intent = parseIntent(message)
  const actionsPerformed = []
  let relatedEntities = []
  let textReply = ''

  switch (intent) {
    case 'high_risk_users': {
      const users = await reputationService.getHighRiskUsers({ subreddit, limit: 10 })
      relatedEntities = users
      textReply =
        users.length > 0
          ? `Found ${users.length} high-risk users. Top: ${users.slice(0, 3).map((u) => u.username).join(', ')}.`
          : 'No high-risk users flagged in this subreddit right now.'
      break
    }
    case 'lockdown': {
      const state = await lockdownStateService.activateLockdown({
        subreddit,
        moderatorId,
        moderatorName,
        freezePosting: true,
        slowMode: true,
        subredditLocked: true,
      })
      actionsPerformed.push('lockdown_activated')
      relatedEntities = [state]
      textReply = `Emergency lockdown activated for ${subreddit}. Posting frozen, slow mode on.`
      break
    }
    case 'recent_raids': {
      const { active, history } = await raidSimulationService.getRaidSimulationStatus()
      relatedEntities = history
      textReply = active
        ? `Active raid simulation ${active.simulationId} at threat level ${active.threatLevel}.`
        : `No active simulation. ${history.length} past runs in history.`
      break
    }
    case 'export_report': {
      textReply = 'Moderation report export queued. Use Analytics → Export for full CSV download.'
      actionsPerformed.push('export_hint')
      break
    }
    case 'mute_toxic': {
      const users = await reputationService.getHighRiskUsers({ subreddit, limit: 5 })
      actionsPerformed.push('mass_mute_simulated')
      textReply = `Simulated mass mute for ${users.length} high-risk accounts.`
      relatedEntities = users
      break
    }
    case 'start_raid': {
      const sim = await raidSimulationService.startRaidSimulation({ subreddit, moderatorId, moderatorName })
      actionsPerformed.push('raid_started')
      relatedEntities = [sim]
      textReply = `Raid simulation started on ${subreddit}. Threat level rising.`
      break
    }
    case 'stop_raid': {
      const sim = await raidSimulationService.stopRaidSimulation({ moderatorId, moderatorName })
      actionsPerformed.push('raid_stopped')
      relatedEntities = sim ? [sim] : []
      textReply = sim ? `Stopped simulation ${sim.simulationId}.` : 'No active raid simulation.'
      break
    }
    case 'appeals': {
      const { appeals, stats } = await appealService.listAppeals({ limit: 5 })
      relatedEntities = appeals
      textReply = `Appeals: ${stats.pending} pending, ${stats.approved} approved, ${stats.rejected} rejected.`
      break
    }
    case 'help':
      textReply =
        'Commands: "show high risk users", "lock subreddit", "show recent raids", "export moderation report", "mute toxic users", "start raid simulation", "show appeals".'
      break
    default:
      textReply =
        'I did not recognize that command. Try: "show high risk users", "lock subreddit", or "start raid simulation".'
  }

  await createAuditLog({
    entityType: 'copilot_chat',
    entityId: moderatorId,
    action: intent,
    actorId: moderatorId,
    actorName: moderatorName,
    message: message.slice(0, 200),
  })

  emitCopilotAction({ intent, textReply, actionsPerformed })

  return { textReply, intent, actionsPerformed, relatedEntities }
}

module.exports = { processCopilotMessage, parseIntent }
