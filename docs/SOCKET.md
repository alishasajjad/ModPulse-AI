# Socket.io events

ModPulse AI uses **Socket.io 4** on the same host as the REST API (default **port 5000**).

---

## Connection

```javascript
import { io } from 'socket.io-client'

const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
  path: '/socket.io',
  transports: ['websocket', 'polling'],
  auth: { token: accessToken },
})
```

The frontend `socketService.js` wraps connection, throttling (2s per event type), and cleanup.

---

## Authentication

Pass the JWT access token in the handshake:

```javascript
auth: { token: '<access_token>' }
```

Server middleware (`backend/src/config/socket.js`) verifies the token unless `AUTH_DISABLED=true`.

On success, the socket joins:

- `threat-dashboard`
- `copilot-dashboard`
- `analytics-dashboard`
- `user:<userId>` (when applicable)

---

## Client → server

| Event | Payload | Description |
|-------|---------|-------------|
| `threat:subscribe` | `{ subreddit?: string }` | Subscribe to threat room for subreddit |
| `copilot:subscribe` | `{ subreddit?, moderatorId? }` | Join copilot dashboard streams |
| `analytics:subscribe` | `{ subreddit? }` | Join analytics live updates |
| `user:subscribe` | — | Join user-specific room |

Emitted via `subscribeAllChannels(subreddit)` on connect.

---

## Server → client

### Connection

| Event | Description |
|-------|-------------|
| `modpulse:connected` | Handshake confirmation with timestamp |
| `threat:subscribed` | Threat subscription ack |
| `copilot:subscribed` | Copilot subscription ack |
| `analytics:subscribed` | Analytics subscription ack |

### Threat & moderation

| Event | Description |
|-------|-------------|
| `threat:alert` | New or updated threat alert |
| `threat:emergency` | Critical emergency broadcast |
| `threat:metrics` | Threat velocity / metrics update |
| `moderation:alert` | Moderation pipeline alert |
| `threat:lockdown` | Lockdown triggered via threat actions |
| `threat:raid-resolved` | Raid marked resolved |
| `threat:investigation` | Investigation opened |
| `threat:spam-blocked` | Coordinated spam block |
| `threat:severity-changed` | Alert severity adjusted |
| `alert:updated` | Generic alert status sync |

### Raid simulator (`/api/os`)

| Event | Payload highlights |
|-------|-------------------|
| `raid:started` | `simulationId`, `raidId`, `subreddit`, `threatLevel` |
| `raid:tick` | `threatLevel`, `simulatedUsers`, `commentsPerMinute`, `event` |
| `raid:threat-level` | `simulationId`, `threatLevel` |
| `raid:ended` | `simulationId`, `status`, optional `reset` |

Also pushes `analytics:live-metrics` on raid ticks for dashboard charts.

### Copilot

| Event | Description |
|-------|-------------|
| `copilot:alert` | Copilot-facing moderation alert |
| `copilot:queue` | Queue update (new item, etc.) |
| `copilot:recommendation` | New recommendation |
| `copilot:action` | Action executed (including NL chat side effects) |
| `copilot:intervention` | Intervention suggestion |
| `copilot:emergency` | Critical copilot emergency |
| `copilot:metrics` | Copilot activity metrics |

### Analytics

| Event | Description |
|-------|-------------|
| `analytics:live-metrics` | Live velocity, health, heatmap drivers |
| `analytics:dashboard-refresh` | Trigger dashboard refetch |
| `analytics:update` | General analytics patch |
| `analytics:chart` | Chart-specific update |

### Sandbox

| Event | Description |
|-------|-------------|
| `sandbox:subreddit-created` | New sandbox subreddit |
| `sandbox:user-created` | New sandbox user |
| `sandbox:post-created` | New sandbox post |
| `sandbox:comment-created` | Comment + analysis result |
| `sandbox:moderation-action` | Ban / warn / mute applied |

### Appeals

| Event | Description |
|-------|-------------|
| `appeal:created` | New appeal submitted |
| `appeal:updated` | Appeal approved / rejected / reviewed |

### Lockdown

| Event | Description |
|-------|-------------|
| `lockdown:updated` | Lockdown activated or cleared (`active`, flags, `message`) |

### Reputation

| Event | Description |
|-------|-------------|
| `user:reputation-updated` | Trust / ban risk scores updated |

---

## Frontend consumption

`ModPulseProvider` subscribes to core events and updates alerts, threat feed, and analytics state. OS components (`RaidSimulatorPanel`, `LockdownBanner`, etc.) add focused subscriptions with cleanup on unmount.

**System status bar** listens to `connect`, `disconnect`, and `connect_error` for offline/reconnecting UI.

---

## Reconnection

Client config:

- `reconnection: true`
- `reconnectionAttempts: 12`
- `reconnectionDelay: 3000` – `15000` ms

Server supports `connectionStateRecovery` (max disconnection 120s).

---

## Performance notes

- Event handlers are **throttled** (2s) in `socketService.js` to reduce UI refetch storms.  
- `ModPulseProvider` debounces socket-driven refetches (~4s).  
- Subscribe once per connection; `subscribeAllChannels` is throttled on reconnect.

---

## Rooms

| Room | Purpose |
|------|---------|
| `threat-dashboard` | Global threat/moderation broadcasts |
| `threat:<subreddit>` | Subreddit-scoped threat events |
| `copilot-dashboard` | Copilot queue & actions |
| `copilot:<subreddit>` | Subreddit-scoped copilot |
| `analytics-dashboard` | Analytics live metrics |
| `user:<userId>` | User notifications |

---

## Testing sockets

1. Log in via UI and open browser DevTools → Network → WS.  
2. Confirm connection to `localhost:5000/socket.io`.  
3. Start raid simulation — observe `raid:tick` frames.  
4. Activate lockdown — observe `lockdown:updated`.  

Use `AUTH_DISABLED=true` only for local socket debugging without JWT.
