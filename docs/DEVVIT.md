# Devvit integration

ModPulse includes a **Reddit Devvit** app (`devvit/`) for native Reddit moderation hooks — webhooks, installs, and mock development payloads.

---

## Overview

Devvit events flow into the same **moderation pipeline** as API and sandbox content:

1. Webhook received at `/api/devvit/*`  
2. Payload validated (secret / mock flags)  
3. Normalized into Reddit event shape  
4. `redditEventProcessor` → `runModerationPipeline`  
5. Socket.io broadcasts to connected dashboards  

---

## Development setup

### Backend environment

```env
DEVVIT_API_KEY=your_devvit_key
DEVVIT_WEBHOOK_SECRET=shared_secret_for_hmac
DEVVIT_ALLOW_OPEN_IN_DEV=true
DEVVIT_ALLOW_MOCK=true
```

| Flag | Purpose |
|------|---------|
| `DEVVIT_ALLOW_MOCK` | Accept mock payloads without Reddit |
| `DEVVIT_ALLOW_OPEN_IN_DEV` | Relaxed webhook auth for local testing |
| `DEVVIT_WEBHOOK_SECRET` | Verify production webhook signatures |

### API routes

Mounted at `/api/devvit` (see `backend/src/routes/devvitRoutes.js`).

Typical endpoints (see root `GET /` index for current list):

| Path | Description |
|------|-------------|
| `POST /api/devvit/events` | Ingest moderation event |
| `POST /api/devvit/install` | Register installation |
| `GET /api/devvit/status` | Integration status |
| `POST /api/devvit/mock/simulate` | Trigger mock event (dev) |

Some routes may be public for Reddit callbacks; others require authentication — check route definitions in code.

---

## Webhook flow

```mermaid
sequenceDiagram
  participant Reddit as Reddit Devvit
  participant API as ModPulse API
  participant Pipe as Moderation Pipeline
  participant DB as MongoDB
  participant WS as Socket.io

  Reddit->>API: POST /api/devvit/events
  API->>API: Validate secret / signature
  API->>Pipe: Normalize + analyze
  Pipe->>DB: ModerationLog
  Pipe->>WS: moderation:alert
```

---

## Event types

Mock simulator supports shapes such as:

- `onCommentCreate`  
- `onPostSubmit`  
- `onCommentReport`  
- `onModAction`  

Processed by `redditMockSimulator.js` and `redditEventProcessor.js`.

---

## Moderation source

Devvit-ingested logs use `source: devvit` on `ModerationLog` (valid enum value).

---

## Production checklist

- [ ] `DEVVIT_ALLOW_MOCK=false`  
- [ ] `DEVVIT_ALLOW_OPEN_IN_DEV=false`  
- [ ] Strong `DEVVIT_WEBHOOK_SECRET` configured  
- [ ] Devvit app manifest points to production API URL (`API_PUBLIC_URL`)  
- [ ] HTTPS required for webhook endpoints  
- [ ] Rate limits and payload size limits respected  

---

## Local testing without Reddit

1. Enable mock flags in `.env`.  
2. Use CLI mock script:

```bash
cd backend
npm run reddit:mock
```

3. Or call Devvit mock endpoint:

```bash
curl -X POST http://localhost:5000/api/devvit/mock/simulate \
  -H "Content-Type: application/json" \
  -d '{ "subreddit": "r/gaming", "count": 5 }'
```

(Adjust body to match current API contract.)

4. Watch Threat Detection and AI Moderation feeds update via Socket.io.

---

## Package directory

See `devvit/` in the repository for:

- App manifest and configuration  
- Build / upload instructions to Reddit  
- Devvit-specific README if present  

---

## Related docs

- [Architecture](ARCHITECTURE.md)  
- [AI workflows](AI_WORKFLOWS.md)  
- [Socket.io events](SOCKET.md)  
- [Environment variables](ENVIRONMENT.md)
