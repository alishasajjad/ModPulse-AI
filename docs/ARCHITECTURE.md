# Architecture

## Overview

ModPulse AI is a full-stack **AI moderation operating system** for Reddit-style communities. A React single-page application communicates with a Node.js API over **REST** and **Socket.io**. **MongoDB** stores users, moderation logs, threats, analytics snapshots, OS feature state (raids, sandbox, appeals, lockdown), and audit trails.

**AI scoring** uses **Hugging Face Inference API** (`unitary/toxic-bert` by default) with a **local heuristic fallback**. There is **no Google Perspective API** dependency.

**Default API port:** `5000`  
**Default frontend port:** `5173` (Vite dev) or `80` (Docker nginx)

---

## System diagram

```mermaid
flowchart LR
  subgraph FE[Frontend]
    Pages[Pages / Components]
    Ctx[Auth + Theme + ModPulseProvider]
    API[Axios + osApi]
    WS[Socket.io Client]
  end

  subgraph BE[Backend :5000]
    Routes[Express Routes]
    Svc[Services Layer]
    RT[Realtime Emitters]
    AI[HF + Heuristics]
  end

  DB[(MongoDB)]

  Pages --> Ctx
  Ctx --> API
  Ctx --> WS
  API --> Routes
  WS --> RT
  Routes --> Svc
  Svc --> DB
  Svc --> AI
  RT --> WS
```

---

## Frontend (`frontend/src`)

| Area | Responsibility |
|------|----------------|
| **Pages** | Landing, auth, dashboard modules, Reddit sandbox |
| **Context** | `AuthContext`, `ThemeContext`, `ModPulseProvider`, `ToastContext`, `LayoutContext` |
| **Services** | `axiosClient` (JWT refresh), `socketService` (throttled subscriptions), `api/*`, `osApi` |
| **Components** | Glass UI, charts (Recharts), threat/AI/analytics modules, `components/os/*` |
| **Routing** | React Router — protected `AppLayout` shell |

### Real-time state

`ModPulseProvider` centralizes REST fetchers per route, Socket.io subscriptions, and action handlers (resolve raid, lockdown, copilot actions). Socket listeners use **debouncing** to limit refetch storms.

### Theme

`ThemeContext` + `modpulse-theme` in `localStorage`. Blocking script in `index.html` prevents flash of wrong theme.

---

## Backend (`backend/src`)

| Area | Responsibility |
|------|----------------|
| **Routes** | `/api/auth`, `/moderation`, `/threats`, `/copilot`, `/analytics`, `/community`, `/os`, etc. |
| **Controllers** | HTTP adapters — thin, delegate to services |
| **Services** | Business logic, AI pipeline, raid simulation, sandbox, appeals |
| **Models** | Mongoose schemas with indexes |
| **Middleware** | JWT auth, RBAC, rate limits, sanitization, metrics |
| **Config** | `socket.js` — JWT handshake, dashboard rooms |

### ModPulse OS (`/api/os`)

Extension layer for interactive demo features:

- Raid simulation (`raidSimulationService`)
- Reddit sandbox (`sandboxService`)
- Copilot NL chat (`copilotChatService` — rule-based intents)
- Appeals (`appealService`)
- Lockdown state (`lockdownStateService`)
- Reputation (`reputationService`)
- Timeline replay (`timelineReplayService`)
- Accuracy metrics (`accuracyMetricsService`)

---

## Request flows

### Authenticated REST

1. Browser loads Vite bundle.  
2. Login → access + refresh JWT stored client-side.  
3. Axios interceptor attaches `Authorization` header; refreshes on `401`.  
4. Page mount triggers route-specific fetch in `ModPulseProvider`.  
5. Controller → service → MongoDB → JSON response.

### AI moderation

1. `POST /api/moderation/analyze` or pipeline via sandbox/Reddit event.  
2. `aiModerationService.analyzeComment` → Hugging Face or heuristics.  
3. `commentExplanation` builds reason summary, category, confidence.  
4. `moderationLogService.saveModerationLog` persists with `source` enum.  
5. High risk → `emitModerationAlert`, copilot queue update.

### Raid simulation

1. `POST /api/os/raid/start` creates `RaidSimulation` + `RaidDetectionLog`.  
2. Interval ticks enqueue mock Reddit events + update threat level.  
3. Socket emits `raid:tick`, `raid:threat-level`, `analytics:live-metrics`.  
4. `POST /api/os/raid/stop` clears interval; `reset` removes simulation documents.

### Socket.io

1. Client connects with JWT in `auth.token`.  
2. Server joins `threat-dashboard`, `copilot-dashboard`, `analytics-dashboard`.  
3. Client emits `threat:subscribe`, `copilot:subscribe`, `analytics:subscribe`.  
4. Services emit namespaced events on state changes.

---

## Security

- Helmet security headers, XSS sanitization, Mongo query sanitization  
- Rate limiting on `/api` routes; stricter limits on auth endpoints  
- RBAC via `authorize()` middleware and role ranks  
- Production env validation (`validateEnv.js`)  
- Audit logging for critical actions (lockdown, raids, appeals, copilot)

---

## Background jobs

| Job | Purpose |
|-----|---------|
| `redditEventQueue` | Process normalized Reddit/Devvit events |
| `threatMonitorService` | Periodic threat evaluation |
| `analyticsMonitorService` | Analytics snapshot refresh signals |
| `copilotMonitorService` | Copilot queue maintenance |
| `snapshotRefreshJob` | Scheduled snapshot updates |
| `automationScheduler` | Rule-based automation triggers |
| `demoModeService` | Optional traffic generator when `DEMO_MODE=true` |

---

## Observability

- Structured logger (`utils/logger.js`)
- `GET /health` — liveness
- `GET /metrics` — request counts and timing

---

## Deployment topology

```
[CDN / Vercel]  →  static React (VITE_API_URL → API host)
       │
       ├── REST  →  [Railway / Render / VPS :5000]
       └── WSS   →  Socket.io on same host
                        │
                        └── [MongoDB Atlas]
                        └── [Redis optional]
```

---

## Devvit (`devvit/`)

Reddit-native app package for webhooks and install flows. Events normalize into the same moderation pipeline as API-ingested content. See [DEVVIT.md](DEVVIT.md).

---

## Performance optimizations

- In-memory analysis cache (`memoryCache`) for repeated comment text  
- Request cache + debounced socket refetch on frontend (`requestCache`, 4s debounce)  
- Throttled socket event handlers (2s per event type)  
- Lazy-loaded route chunks (`React.lazy`)  
- MongoDB indexes on hot query fields (see [DATABASE.md](DATABASE.md))
