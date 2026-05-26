# ModPulse AI — Frontend

React 19 single-page application for the ModPulse AI moderation operating system.

**Dev server:** `http://localhost:5173`  
**API target:** `http://localhost:5000` (via `VITE_API_URL`)

Documentation: [../README.md](../README.md) · [docs/](../docs/)

---

## Stack

| Technology | Purpose |
|------------|---------|
| React 19 + Vite 8 | UI framework & bundler |
| Tailwind CSS 4 | Styling (dark/light themes) |
| React Router 7 | Client routing |
| Axios | REST with JWT refresh |
| Socket.io Client | Real-time dashboards |
| Framer Motion | Animations |
| Recharts | Analytics charts |
| Lucide React | Icons |

---

## Quick start

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Ensure backend is running: `cd backend && npm run dev`

Open **http://localhost:5173**

---

## Environment

```env
VITE_API_URL=http://localhost:5000
```

Socket.io connects to the same host at path `/socket.io`.

---

## Pages

| Route | Description |
|-------|-------------|
| `/` | Marketing landing |
| `/login`, `/signup` | Authentication |
| `/dashboard` | Command center |
| `/ai-moderation` | AI analyze + explanation panel |
| `/threat-detection` | Threats + raid simulator + lockdown |
| `/reddit-sandbox` | Fake Reddit demo environment |
| `/copilot` | Queue, recommendations, NL chat |
| `/alerts` | Alerts center |
| `/community-intelligence` | Mood & sentiment |
| `/analytics` | Charts, heatmaps, accuracy dashboard |
| `/settings` | Platform & notification prefs |

---

## Key directories

```
frontend/src/
├── components/
│   ├── os/           # Raid sim, sandbox, appeals, lockdown, etc.
│   ├── dashboard/
│   ├── threat-detection/
│   └── ui/
├── context/          # Auth, Theme, ModPulseProvider
├── pages/
├── routes/
├── services/
│   ├── api/          # REST clients (+ osApi.js)
│   └── socketService.js
└── hooks/
```

---

## Theme system

- Toggle: navbar sun/moon icon  
- Storage key: `modpulse-theme` (`dark` | `light`)  
- No flash on load (inline script in `index.html`)  
- Provider: `ThemeContext.jsx`

---

## Real-time data

`ModPulseProvider` handles:

- Per-route REST fetching with caching  
- Socket subscriptions (throttled)  
- Action handlers: raids, lockdown, copilot, alerts  
- Toast notifications & sound alerts (settings)

Hook: `useModPulse()` from `@/hooks/useModPulse`

---

## OS components (`components/os/`)

| Component | Feature |
|-----------|---------|
| `RaidSimulatorPanel` | Start/stop/reset raid simulation |
| `RedditSandboxPanel` | Sandbox CRUD + live AI |
| `ModeratorCopilotChat` | Natural-language commands |
| `AppealsDashboard` | Appeal workflow |
| `EmergencyLockdownPanel` | Lockdown controls |
| `AIExplanationPanel` | Toxicity explanations |
| `AccuracyDashboard` | AI quality metrics |
| `LiveHeatmapPanel` | Real-time heatmap |
| `LockdownBanner` | Global lockdown status |

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Preview production build |
| `npm test` | Vitest unit tests |
| `npm run lint` | ESLint |

---

## Socket events (client)

```javascript
import { subscribeSocket, connectSocket } from '@/services/socketService'

connectSocket(accessToken)
const unsub = subscribeSocket('raid:tick', (payload) => {
  console.log(payload.threatLevel)
})
// cleanup: unsub()
```

Full list: [docs/SOCKET.md](../docs/SOCKET.md)

---

## License

MIT — see repository [LICENSE](../LICENSE)
