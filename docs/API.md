# API reference

**Base URL (development):** `http://localhost:5000`  
**Default port:** `5000`

Protected routes require:

```http
Authorization: Bearer <access_token>
```

Unless `AUTH_DISABLED=true` (development only).

---

## Response format

**Success:**

```json
{
  "success": true,
  "data": { }
}
```

**Error:**

```json
{
  "success": false,
  "message": "Human-readable error"
}
```

---

## Health & metrics

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | No | API info & endpoint index |
| GET | `/health` | No | Liveness check |
| GET | `/metrics` | Yes* | Request metrics |

---

## Auth `/api/auth`

| Method | Path | Description |
|--------|------|-------------|
| POST | `/register` | Create account |
| POST | `/login` | Access + refresh tokens |
| POST | `/refresh` | Rotate access token |
| POST | `/logout` | Revoke refresh token |
| GET | `/me` | Current user profile |
| POST | `/forgot-password` | Request password reset |
| POST | `/reset-password` | Complete password reset |
| GET | `/reddit` | Start Reddit OAuth |
| GET | `/reddit/callback` | OAuth callback |

---

## Moderation `/api/moderation`

| Method | Path | Description |
|--------|------|-------------|
| POST | `/analyze` | Analyze comment text (AI + explanation fields) |
| GET | `/logs` | Recent moderation logs |
| GET | `/logs/:id` | Single log by ID |
| PATCH | `/logs/:id` | Update log / final decision |
| POST | `/logs/:id/rerun` | Re-run AI analysis |
| POST | `/notes` | Add moderator note |
| GET | `/history` | History by subreddit |
| GET | `/ai/connectivity` | Provider connectivity probe |
| GET | `/ai/health` | AI provider health status |
| POST | `/ai/probe` | Manual provider probe |

**Analyze response includes (when available):**

- `toxicityScore`, `spamProbability`, `aggressionLevel`, `riskScore`
- `recommendedAction`, `analysisProvider`
- `reasonSummary`, `highlightedPhrases`, `toxicityCategory`, `confidence`, `aiReasoning`

---

## Threats `/api/threats`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/overview` | Threat dashboard overview |
| GET | `/raids` | Raid detection logs |
| GET | `/high-risk-users` | High-risk user list |
| GET | `/suspicious-activity` | Suspicious activity feed |
| GET | `/live-alerts` | Live alert stream data |
| GET | `/alerts` | List/filter alerts |
| PATCH | `/alerts/:alertId` | Update alert status |
| GET | `/alerts/:alertId/incident` | Incident detail |
| POST | `/raids/:raidId/resolve` | Resolve raid |
| POST | `/investigations` | Open user investigation |
| POST | `/spam/block` | Block coordinated spam cluster |
| POST | `/notes` | Add threat note |
| POST | `/lockdown` | Threat-module lockdown simulation |
| PATCH | `/alerts/:alertId/severity` | Adjust alert severity |

Query params often include `subreddit`, `range` (e.g. `24h`, `7d`).

---

## Copilot `/api/copilot`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/queue` | Prioritized moderation queue |
| GET | `/reports` | Copilot reports |
| GET | `/recommendations` | AI recommendations |
| GET | `/actions` | Recent copilot actions |
| POST | `/actions` | Execute queue action |
| GET | `/workload` | Moderator workload stats |
| GET | `/insights` | Copilot insights / briefing |

---

## Analytics `/api/analytics`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/dashboard` | Full analytics dashboard |
| GET | `/summary` | Summary metrics |
| GET | `/heatmaps` | Toxicity & workload heatmaps |
| GET | `/trends` | Trend series |
| GET | `/moderators` | Moderator performance |
| GET | `/community-growth` | Growth metrics |
| GET | `/activity` | Activity metrics |
| GET | `/ai-insights` | AI-generated insights |
| GET | `/performance` | System performance stats |
| POST | `/snapshot` | Create analytics snapshot |
| POST | `/refresh` | Recalculate analytics |
| GET | `/export` | Export CSV/JSON report |

---

## Community `/api/community`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/insights` | Community intelligence insights |
| GET | `/mood` | Mood / sentiment breakdown |
| POST | `/refresh` | Refresh community metrics |
| POST | `/snapshot` | Create community snapshot |
| POST | `/compare` | Compare time periods |
| POST | `/recalculate` | Force recalculation |
| GET | `/export` | Export community report |

---

## Settings `/api/settings`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Platform settings |
| PATCH | `/` | Update settings (admin) |

---

## Notifications `/api/notifications`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | User notifications |
| PATCH | `/:id/read` | Mark notification read |

---

## Reddit `/api/reddit`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/subreddits` | Connected subreddits |
| POST | `/sync` | Sync subreddit data |

---

## Automation `/api/automation`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | List automation rules |
| POST | `/` | Create automation rule |

---

## ModPulse OS `/api/os`

Interactive operating-system features for demos and advanced moderation workflows.

### Raid simulator

| Method | Path | Description |
|--------|------|-------------|
| POST | `/raid/start` | Start coordinated raid simulation |
| POST | `/raid/stop` | Stop active simulation |
| POST | `/raid/reset` | Reset simulation state |
| GET | `/raid/status` | Active simulation + history |

**Start body example:**

```json
{
  "subreddit": "r/gaming",
  "moderatorId": "mod_1",
  "moderatorName": "Moderator"
}
```

### Reddit sandbox

| Method | Path | Description |
|--------|------|-------------|
| GET | `/sandbox` | Full sandbox state |
| POST | `/sandbox/subreddits` | Create sandbox subreddit |
| POST | `/sandbox/users` | Create sandbox user |
| POST | `/sandbox/posts` | Create post (AI analyzes title/body) |
| POST | `/sandbox/comments` | Add comment (live AI pipeline) |
| POST | `/sandbox/moderate` | Ban / warn / mute sandbox user |

### Reputation

| Method | Path | Description |
|--------|------|-------------|
| GET | `/reputation` | List reputation records |
| GET | `/reputation/high-risk` | High-risk users |
| GET | `/reputation/:username` | User reputation detail |

### Copilot chat

| Method | Path | Description |
|--------|------|-------------|
| POST | `/copilot/chat` | Natural-language command |

**Body example:**

```json
{
  "message": "show high risk users",
  "subreddit": "r/gaming"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "textReply": "...",
    "intent": "high_risk_users",
    "actionsPerformed": [],
    "relatedEntities": []
  }
}
```

Supported intents include: `high_risk_users`, `lockdown`, `recent_raids`, `export_report`, `mute_toxic`, `start_raid`, `stop_raid`, `appeals`, `help`.

### Timeline replay

| Method | Path | Description |
|--------|------|-------------|
| GET | `/timeline/:incidentId` | Ordered incident steps |

Query: `?type=simulation` for raid simulation IDs (`SIM-...`).

### Appeals

| Method | Path | Description |
|--------|------|-------------|
| GET | `/appeals` | List appeals + stats |
| POST | `/appeals` | Submit appeal (AI re-review) |
| PATCH | `/appeals/:appealId` | Approve / reject appeal |

**Submit body example:**

```json
{
  "username": "u/test_user",
  "subreddit": "r/gaming",
  "appealReason": "Comment was sarcasm",
  "commentText": "original comment text"
}
```

### Lockdown

| Method | Path | Description |
|--------|------|-------------|
| GET | `/lockdown` | Current lockdown state (`?subreddit=`) |
| POST | `/lockdown/activate` | Activate emergency lockdown |
| POST | `/lockdown/clear` | Clear lockdown |

### Accuracy & live metrics

| Method | Path | Description |
|--------|------|-------------|
| GET | `/accuracy` | AI moderation accuracy dashboard (`?range=7d`) |
| GET | `/live-metrics` | Real-time heatmap + health scores |

---

## Demo `/api/demo`

Requires `DEMO_MODE=true` in backend environment.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/status` | No | Demo mode status |
| POST | `/seed` | Yes | Seed presentation data |
| POST | `/traffic/start` | super_admin | Start simulated socket traffic |
| POST | `/traffic/stop` | super_admin | Stop simulated traffic |

---

## Devvit `/api/devvit`

See [DEVVIT.md](DEVVIT.md). Selected routes are public for webhooks; others require authentication.

---

## Moderation log `source` values

| Value | Origin |
|-------|--------|
| `api` | Direct API analyze |
| `reddit` | Reddit sync / events |
| `devvit` | Devvit webhooks |
| `mock` | Mock simulator |
| `sandbox` | Reddit sandbox |
| `appeal` | Appeal re-analysis |
| `copilot` | Copilot-triggered |
| `simulation` | Raid / demo simulation |
| `automation` | Automation rules |
| `realtime` | Real-time ingest |

---

## WebSocket

Real-time events are documented in [SOCKET.md](SOCKET.md). Socket server path: `/socket.io` on the same host as the API.
