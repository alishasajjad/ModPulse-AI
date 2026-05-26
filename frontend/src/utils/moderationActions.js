export const ACTION_TYPE_MAP = {
  remove: 'Remove Content',
  warn: 'Warn User',
  mute: 'Mute User',
  ban: 'Ban User',
  lock: 'Lock Thread',
  escalate: 'Escalate Case',
  approve: 'Approve Content',
  ignore: 'Ignore Report',
}

export const DESTRUCTIVE_ACTIONS = new Set(['ban', 'remove', 'escalate'])

export function mapActionIdToType(actionId) {
  return ACTION_TYPE_MAP[actionId] || actionId
}
