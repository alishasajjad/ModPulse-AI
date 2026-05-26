import { io } from 'socket.io-client'
import { getAccessToken } from './authStorage'

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

let socket = null
const listeners = new Map()
const throttleState = new Map()
const THROTTLE_MS = 2000

const throttle = (key, fn) => {
  const now = Date.now()
  const last = throttleState.get(key) || 0
  if (now - last < THROTTLE_MS) return
  throttleState.set(key, now)
  fn()
}

export function getSocket() {
  if (socket) return socket

  socket = io(SOCKET_URL, {
    path: '/socket.io',
    transports: ['websocket', 'polling'],
    autoConnect: false,
    reconnection: true,
    reconnectionAttempts: 12,
    reconnectionDelay: 3000,
    reconnectionDelayMax: 15000,
    timeout: 20000,
  })

  socket.on('connect_error', () => {
    /* avoid console spam */
  })

  return socket
}

export function connectSocket(accessToken) {
  const token = accessToken || getAccessToken()
  if (!token) return null

  const s = getSocket()
  const prevToken = s.auth?.token
  s.auth = { token }

  if (s.connected && prevToken === token) return s

  if (s.connected && prevToken !== token) {
    s.disconnect()
  }

  if (!s.connected) s.connect()
  return s
}

export function subscribeSocket(event, handler) {
  const s = getSocket()
  if (!s) return () => {}

  const wrapped = (payload) => throttle(event, () => handler(payload))
  s.on(event, wrapped)
  if (!listeners.has(event)) listeners.set(event, new Set())
  listeners.get(event).add({ wrapped, handler })
  return () => {
    s.off(event, wrapped)
    listeners.get(event)?.delete({ wrapped, handler })
  }
}

export function emitSocket(event, payload) {
  const s = getSocket()
  if (s?.connected) s.emit(event, payload)
}

export function subscribeAllChannels(subreddit = 'all') {
  throttle('subscribe', () => {
    emitSocket('threat:subscribe', { subreddit })
    emitSocket('copilot:subscribe', { subreddit })
    emitSocket('analytics:subscribe', { subreddit })
  })
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect()
    socket = null
    listeners.clear()
    throttleState.clear()
  }
}
