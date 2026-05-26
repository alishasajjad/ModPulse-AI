# Database schema

**Database name (default):** `modpulse_ai`  
**Engine:** MongoDB via Mongoose 9

---

## Overview

ModPulse uses document collections for moderation, threats, analytics, OS features (raid sim, sandbox, appeals), and audit trails. Indexes support dashboard queries under 2 seconds at demo scale.

---

## Core collections

### User

| Field | Description |
|-------|-------------|
| `email` | Unique login email |
| `passwordHash` | bcrypt hash |
| `role` | `super_admin` \| `moderator` \| `analyst` \| `viewer` |
| `displayName`, `avatarUrl` | Profile |
| Reddit tokens | OAuth connection metadata |

### RefreshToken

Hashed refresh tokens for rotation and revocation.

### ModerationLog

AI-scored content queue entries.

| Field | Description |
|-------|-------------|
| `commentText` | Analyzed text |
| `toxicityScore`, `spamProbability`, `aggressionLevel` | 0–1 scores |
| `sentiment` | `positive` \| `neutral` \| `negative` |
| `riskScore` | 0–100 |
| `recommendedAction` | Remove, Warn, Mute, Ignore, Safe |
| `analysisProvider` | huggingface, heuristic, etc. |
| `source` | `api`, `reddit`, `sandbox`, `appeal`, `simulation`, … |
| `subreddit`, `username` | Context |
| `redditCommentId`, `redditPostId`, `redditEventId` | External refs |

**Indexes:** `createdAt`, `subreddit + createdAt`, `riskScore`, `recommendedAction`

### ModerationQueue / ModerationDecision / ModeratorAction

Copilot queue items, human decisions, executed actions with actor metadata.

### ThreatAlert

Live and historical alerts with severity, status, assignee, emergency flag, metadata (simulation, lockdown).

### RaidDetectionLog

Raid incidents including traffic series, heatmap, flow nodes, simulation metadata.

### ThreatInvestigation / IncidentLog / ThreatActivityTimeline

Investigations and chronological threat events (including raid simulation ticks).

### RaidSimulation (OS)

| Field | Description |
|-------|-------------|
| `simulationId` | Unique simulation ID |
| `status` | running, stopped, completed |
| `threatLevel`, `simulatedUsers`, `commentsPerMinute` | Live metrics |
| `events[]` | Subdocuments: tickId, type, message, threatLevel, at |
| `raidId` | Linked RaidDetectionLog |

### SandboxSubreddit / SandboxUser / SandboxPost (OS)

Fake Reddit environment entities. `SandboxPost.comments[]` embeds per-comment analysis results.

### UserReputation (OS)

| Field | Description |
|-------|-------------|
| `username`, `subreddit` | Composite identity |
| `trustScore`, `banRisk`, `spamProbability` | 0–100 |
| `riskTrend[]` | Historical score points |
| `isHighRisk` | Boolean flag |

### Appeal (OS)

Appeal lifecycle: `pending` → `ai_reviewed` → `approved` \| `rejected`, plus `aiReanalysis` object.

### LockdownState (OS)

Per-subreddit emergency flags: `freezePosting`, `slowMode`, `subredditLocked`, `massMuteActive`, `active`.

### AnalyticsSnapshot / CommunityStats / CommunityInsights

Point-in-time analytics and community intelligence metrics.

### AuditLog

Immutable audit trail for security and moderation actions.

**entityType enum includes:**

`moderation`, `alert`, `threat`, `queue`, `analytics`, `community`, `raid`, `user`, `copilot_chat`, `sandbox`, `sandbox_user`, `appeal`, `lockdown`, `raid_simulation`, `reputation_update`, `simulation`, `automation`

### Notification

Per-user in-app notifications.

### PlatformSettings

Global thresholds, AI automation (`autoRemoveEnabled`, `toxicityThreshold`), feature flags.

### ConnectedSubreddit

OAuth-linked subreddits and sync metadata.

### Additional models

`SuspiciousUser`, `ToxicityTimeline`, `ModeratorWorkload`, `ModeratorPerformance`, `CopilotRecommendation`, `RedditEvent`, `AIInterventionLog`, and others support specialized dashboards.

---

## ModerationLog `source` values

| Value | Meaning |
|-------|---------|
| `api` | Direct analyze endpoint |
| `reddit` | Reddit ingest |
| `devvit` | Devvit webhook |
| `mock` | Mock simulator |
| `sandbox` | Reddit sandbox |
| `appeal` | Appeal re-review |
| `copilot` | Copilot-triggered |
| `simulation` | Raid / demo simulation |
| `automation` | Automation scheduler |
| `realtime` | Real-time ingest |

---

## Recommended indexes

Verify after first deploy (Atlas → Collections → Indexes):

```javascript
// Users
{ email: 1 } unique

// ModerationLog
{ createdAt: -1 }
{ subreddit: 1, createdAt: -1 }
{ riskScore: -1 }

// ThreatAlert
{ status: 1, createdAt: -1 }

// AuditLog
{ entityType: 1, createdAt: -1 }

// RaidSimulation
{ simulationId: 1 } unique
{ status: 1, startedAt: -1 }

// Appeal
{ status: 1, createdAt: -1 }

// UserReputation
{ username: 1, subreddit: 1 } unique
{ isHighRisk: 1 }
```

---

## Idempotent writes

OS services use `findOneAndUpdate` with `upsert: true` where appropriate (lockdown state, simulation alerts, reputation) to avoid duplicate key errors on retries.

---

## Backup & migration

- Use MongoDB Atlas automated backups for production.  
- Schema changes are backward-compatible via optional fields and enum extensions.  
- After pulling updates, restart the API so Mongoose reloads model definitions.  

---

## Related docs

- [Architecture](ARCHITECTURE.md)  
- [API reference](API.md)  
- [Environment variables](ENVIRONMENT.md)
