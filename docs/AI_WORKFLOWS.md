# AI workflows

How ModPulse AI scores content, explains decisions, and powers interactive moderation features.

> **Provider stack:** Hugging Face **Toxic-BERT** (`unitary/toxic-bert`) → **heuristic fallback**.  
> **Not used:** Google Perspective API.

---

## Moderation scoring pipeline

```mermaid
flowchart TD
  A[Content ingested] --> B{HF API key set?}
  B -->|Yes| C[Hugging Face Toxic-BERT]
  B -->|No| D[Heuristic provider]
  C -->|Success| E[Normalize scores]
  C -->|Fail/timeout| D
  D --> E
  E --> F[calculateRiskScore]
  F --> G[getRecommendedAction]
  G --> H[buildExplanation]
  H --> I[Save ModerationLog]
  I --> J{Risk >= threshold?}
  J -->|Yes| K[Socket alerts + copilot queue]
  J -->|No| L[Done]
```

### Entry points

| Source | How content arrives |
|--------|---------------------|
| `api` | `POST /api/moderation/analyze` |
| `sandbox` | `POST /api/os/sandbox/comments` |
| `appeal` | Appeal submission re-analysis |
| `reddit` | Reddit event processor |
| `devvit` | Devvit webhooks |
| `mock` | `redditMockSimulator` / demo traffic |
| `simulation` | Raid simulator ticks |

### Hugging Face provider

- File: `backend/src/services/providers/huggingfaceProvider.js`
- Endpoint: `https://api-inference.huggingface.co/models/<HUGGINGFACE_MODEL>`
- Retries with backoff; records latency via `providerLatency.js`
- Maps model labels to `toxicityScore`, `spamProbability`, `aggressionLevel`, `sentiment`

### Heuristic fallback

- File: `backend/src/services/providers/heuristicProvider.js`
- Keyword patterns for toxic, threat, spam, positive signals
- Caps ratio and punctuation density
- Always available offline — ideal for FYP demos without API keys

### Risk & actions

- `riskScore` (0–100) from weighted toxicity, spam, aggression
- `recommendedAction`: `Remove` | `Warn` | `Mute` | `Ignore` | `Safe`
- Threshold alerts default around risk `55+` (configurable via platform settings)

---

## Explanation layer

`backend/src/utils/commentExplanation.js` builds:

| Field | Description |
|-------|-------------|
| `reasonSummary` | Short human-readable summary |
| `highlightedPhrases` | Flagged tokens/phrases |
| `toxicityCategory` | e.g. harassment, spam, threat, profanity |
| `confidence` | 0–99% confidence estimate |
| `provider` | `huggingface` or `heuristic` |
| `aiReasoning` | Expanded rationale for UI panel |

Returned on analyze API and stored on moderation responses. UI: `AIExplanationPanel` + `AIDecisionEngine`.

---

## Copilot workflows

### Queue & recommendations

- `copilotService` syncs queue from `ModerationLog` / `ModerationQueue`
- `recommendationService` generates dynamic suggestions
- `POST /api/copilot/actions` executes approve, escalate, ignore, etc.
- Each action writes `ModeratorAction`, `AuditLog`, emits `copilot:action`

### Natural-language chat (`/api/os/copilot/chat`)

Rule-based intent parser (`copilotChatService.js`) — **no external LLM required**.

| Example command | Intent | Action |
|-----------------|--------|--------|
| show high risk users | `high_risk_users` | Query reputation service |
| lock subreddit | `lockdown` | Activate lockdown state |
| start raid simulation | `start_raid` | Start raid simulator |
| show appeals | `appeals` | List appeal stats |
| show recent raids | `recent_raids` | Raid simulation status |
| mute toxic users | `mute_toxic` | Simulated mass-mute summary |

Responses: `{ textReply, intent, actionsPerformed, relatedEntities }`

---

## Threat & raid detection

- `threatDetectionService` aggregates logs, alerts, raids
- `raidDetectionService` identifies coordinated patterns
- **Raid simulator** (`raidSimulationService`) generates synthetic coordinated bursts:
  - Persists `RaidSimulation`, `RaidDetectionLog`, `ThreatActivityTimeline`
  - Emits `raid:*` and `analytics:live-metrics`
  - Enqueues mock Reddit events through existing processor

---

## Appeals workflow

1. `POST /api/os/appeals` with comment text or content reference  
2. Pipeline re-runs `runModerationPipeline` with `source: appeal`  
3. `Appeal` document stores `aiReanalysis` + status (`pending` → `ai_reviewed`)  
4. Moderator `PATCH` approve/reject → audit log + `appeal:updated` socket  

---

## Reputation scoring

`reputationService` updates on moderation actions:

- `trustScore`, `banRisk`, `spamProbability`
- `riskTrend[]` history for sparkline charts
- `isHighRisk` flag when thresholds exceeded
- Emits `user:reputation-updated`

---

## Lockdown workflow

`lockdownStateService`:

1. Upsert `LockdownState` (freeze, slow mode, subreddit lock, mass mute flags)  
2. Write `AuditLog` (`entityType: lockdown`)  
3. Create emergency `ThreatAlert`  
4. Emit `lockdown:updated` + `threat:emergency`  

Sandbox post/comment creation checks `isPostingAllowed()`.

---

## Accuracy metrics

`accuracyMetricsService` aggregates:

- Total analyzed comments (time range)
- Moderator overrides vs AI recommendation
- Estimated false positives / negatives (from override patterns)
- Average response time
- AI efficiency score
- Daily accuracy trend for charts

Endpoint: `GET /api/os/accuracy?range=7d`

---

## Demo mode

When `DEMO_MODE=true`:

| Endpoint | Behavior |
|----------|----------|
| `POST /api/demo/seed` | Seeds alerts, queue presentation data |
| `POST /api/demo/traffic/start` | Interval emits random socket events |
| `POST /api/demo/traffic/stop` | Stops traffic generator |

Works alongside `SEED_ON_STARTUP=true` for automatic boot-time data.

---

## Health & monitoring

| Endpoint | Purpose |
|----------|---------|
| `GET /api/moderation/ai/health` | Provider status |
| `GET /api/moderation/ai/connectivity` | Network connectivity check |
| `POST /api/moderation/ai/probe` | On-demand probe |

---

## Best practices

1. Always display **confidence + explanation** next to automated decisions.  
2. Require human confirmation for destructive actions (lockdown, ban).  
3. Log AI-influenced decisions to `AuditLog`.  
4. Use raid simulator and sandbox for demos instead of production subreddits.  
5. Set `HUGGINGFACE_API_KEY` in production; rely on heuristics only when acceptable.  

---

## Related docs

- [API reference](API.md)  
- [Socket.io events](SOCKET.md)  
- [Environment variables](ENVIRONMENT.md)
