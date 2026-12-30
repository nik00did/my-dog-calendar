# My Dog Calendar

Personal dog-walk calendar (mobile-first PWA). Monorepo: `web` + `api`.

## Layout

| Package | Role |
| --- | --- |
| `web/` | Vite + React + TypeScript app (localStorage until G3.3) |
| `api/` | Express + MongoDB (snapshot API; browser never talks to Atlas) |

## Scripts (root)

```bash
npm install
cp api/.env.example api/.env   # set MONGODB_URI (local or Atlas)
npm run dev          # web (Vite)
npm run dev:api      # Express, needs Mongo, default :3000
npm run dev:all      # web + api
npm run dev:stack    # Homebrew Mongo, then web + api
npm run typecheck
npm run lint
npm run test         # web + api
npm run test:api
npm run test:coverage
npm run build
npm run build:api
```

Pre-commit (Husky): typecheck → test → lint.

CI (GitHub Actions on PR / `main`): typecheck → lint → test:coverage → test:api → build → build:api.  
Pages deploy is deferred until the app is ready for real use.

API: `GET /health` → `{ ok, db }`. `GET`/`PUT /snapshot` is the calendar document.  
Deploy notes (Render + Atlas) are in `api/README.md`.

## App structure (web)

- `shared/ui` — Atomic Design (atoms → templates)
- `screens` — Home / Calendar / Dogs / Notes
- `shells` — mobile tabs (&lt;1024px) / desktop sidebar (≥1024px)
- `theme` — design tokens + `light-glass` (extensible)

Default route: **Home** (`/`).

## Development plan

Agreed high-level plan: **4 Goals (G)** → **slices**.  
Focus for now: frontend. Monorepo includes both web and API; Express/Mongo is **G3**, PWA is **G4**.

UI mockups are a starting visual base (Apple-like light/glass), not pixel-perfect — iterate with feedback.

Reference style / tooling: Iron Man game v2.0 + Web + API + Mongo playbook.

### G1 — Foundation (monorepo + DX + shell)

Skeleton like Iron Man 2.0: workspaces, quality from day one, empty app shell.

| Slice | What |
| --- | --- |
| **1.1 Monorepo scaffold** ✅ | Root npm workspaces: `web/` + stub `api/` (package/folder + README stub, no logic). Root scripts: `dev`, `lint`, `typecheck`, `test`, `build`. |
| **1.2 Tooling** ✅ | ESLint + Prettier + TS in Iron Man style. **Husky pre-commit**: typecheck → test → lint. **Jest** in `web` (TDD-oriented, coverage threshold aiming ~100%). |
| **1.3 CI** ✅ | GitHub Actions: typecheck, lint, test(+coverage), build on PR/`main`. Pages deploy deferred until the app is usable. |
| **1.4 App shell** ✅ | React Router + Atomic Design (`shared/ui`) + theme tokens (`light-glass`) + Home/Calendar/Dogs/Notes placeholders. Shells: mobile tabs (&lt;1024) / desktop sidebar (≥1024). Default route: Home. See `.cursor/architecture.md`. |
| **1.5** | _Skipped._ PWA base moved to **G4** — needs a hosted HTTPS app (iPhone Add to Home Screen). Desktop Chrome install is not a useful proxy. |
| **1.6 Data contracts** ✅ | Domain types + thin **`localStorage`** adapter (one JSON document + version). Offline is a **backup path**: write a walk note without network, then push to Mongo when online — not a full multi-device/conflict product. At most ~two phones, not simultaneous. No RxDB / IndexedDB / TanStack Query / Redux in this slice (RxDB only if usage later outgrows localStorage). Entities: **`myDogs`** (always a list — owner has **several** dogs; never a singleton) · **`dogFriends`** (many) · **`events`** (`CalendarEvent`, not `Walk` / not DOM `Event`). `CalendarEvent.type`: `"walk"` \| `"training"` (extensible; default `"walk"`). Fields: id, dateTime (ISO), optional location, **`myDogIds[]`** + **`dogFriendIds[]`**, status planned/done, notes, takeaways, optional mood great/okay/tricky, createdAt/updatedAt. Notes live on the event; profiles aggregate events that include that dog. Same store interface later for the API client. |

**Suggested start order:** 1.1 → 1.2 → 1.3 → 1.4 → **1.6** → 2.1 → **2.2 persist** → **3.3a** → **3.4a** → **3.3b** (snapshot HTTP with Bearer) → **3.4b** → **3.4c** → **3.3c** (3.3d with 3.3c) → 2.2b / **2.2c** / 2.3 data / 2.4 → **3.5** → G4 (PWA once the app is on HTTPS). Do not expose an unauthenticated snapshot on a public API.

### G2 — Core product (local-first UX)

Working app on **localStorage**: CRUD + main screens from mockups (refined via feedback).  
Tabs stay **Home · Calendar · Dogs · Notes** (no Today tab). Home UI is TBD — do not block on it. Go slowly; each slice is designed in place, not rushed.

Calendar visual polish (cells, gradient, tab bar) stays in 2.1 — do not reopen height/PWA work here.

| Slice | What |
| --- | --- |
| **2.1 Calendar UI** ✅ | Month grid first (mockup A, minus Week/Month toggle and dog chips): prev/next, month title, today highlight, occupancy dots (`walk` blue / `training` green). Reads the store (empty is fine). Full-width, responsive. Any day opens day preview. |
| **2.2 Event create (local)** ✅ | Create-form UI (`/calendar/new`, plus / day click). Save writes `createCalendarEvent` → `store.saveEvent`. Date+time → `dateTime` (local ISO). Default `type: "walk"`, `status: "planned"`. Location/notes from the form. Mock friends are not written to `dogFriendIds` (2.4). After Save → `/calendar`; occupancy from a live snapshot. Store stays **sync**. |
| **2.2b Event edit** ✅ | Same screen, `/calendar/:eventId/edit`. Until **2.2c**: occupied day → earliest event on that day; plus / empty day stay create. Prefill from `store.load().events` by id. Missing id → back to calendar. Upsert via `saveEvent`. Edit: Delete (left) removes the event then returns to calendar; Save stays on the right. Create has no Delete. |
| **2.2c Day preview** ✅ | Cell click → `/calendar/day/:date` (schedule + list toggle in header). Schedule: full 0–23 hour grid (scrollable, scroll focuses first event); one hour row per event block. Full height between header and tab bar. Empty day + Add; header plus → create with that date. Event tap → edit; list Edit / Delete inline (any date, including past). Calendar plus stays create. Replaces occupied→edit / empty→create. |
| **2.3 Home** | Pack hub; next event / friends when there is data. Not a Today tab. **Next event** reads the store: soonest `dateTime` ≥ now (empty card if none). Friends carousel still mocks until 2.4. |
| **2.4 Dogs / Pack** | **My dogs** (plural) + friends list; create/edit; friend profile (traits, ratings). |
| **2.5 Event log + Notes** | Post-event form (notes, takeaways, mood — walk-first); journal / history from profiles. |
| **2.6 Desktop layout** | Secondary: sidebar/split (mockup F), last; do not block mobile. |

Per slice: tests for storage/domain first, then UI; keep coverage high.

### G3 — Backend (API + Mongo)

Stub `api/` → a real backend. Frontend stays on **localStorage** until the client seam. **No PWA here.**

| Slice | What |
| --- | --- |
| **3.1 Base backend** ✅ | Lift the stub into a real Express app: health, env, CORS, `dev`/`typecheck`/`test` scripts, CI for `api`. No Atlas yet. |
| **3.2 Express + Mongo** ✅ | Playbook path: in-memory → Mongo → CORS → Render + Atlas. |
| **3.3a Async store port** | `CalendarStore` methods return `Promise`. localStorage adapter wraps sync in `Promise.resolve`. One app-level store; screens do not construct the adapter themselves. |
| **3.3b Snapshot HTTP** | `config.api.url` from `VITE_API_URL`. GET/PUT `/snapshot` through the same store interface. UI reads **localStorage** only. Online: GET hydrates local; Save writes local then PUTs the whole document. Offline: local only. Browser never talks to Atlas. |
| **3.3c Loading UI** | Spinner atom. Calendar shows loading while the snapshot hydrates; create form shows saving. Empty occupancy until load resolves. |
| **3.3d Health (Query)** | **TanStack Query** only for non-domain HTTP (`GET /health`, `GET /auth/session`, etc.) — not a second cache of dogs/events. Can run with 3.3c. |
| **3.4a JWT auth (API)** ✅ | Env: `JWT_SECRET`, `JWT_EXPIRES_IN`, `AUTH_USERNAME`, `AUTH_PASSWORD` or `AUTH_PASSWORD_HASH`. Optional `AUTH_DISABLED` for local only. `POST /auth/login` → JWT; `GET /auth/session` (Bearer). Middleware on `GET`/`PUT /snapshot` when auth is on. Calendar Mongo `_id` = JWT `sub` (single owner id, e.g. `owner`), not `"default"`. Migrate existing `default` doc once if needed. Tests: login + 401/200 on snapshot. Deps: `jsonwebtoken`, bcrypt. |
| **3.4b Login UI (web)** ✅ | Route `/login` outside tab shell (`light-glass`, `TextInput` + `password`, `Button`). `web/src/auth/`: token storage (`config.auth.storageKey`), `login()`, `Authorization` helper for API calls. On success → `from` query or `/`. Extend `TextInput` type with `password`. Tests: form + token persistence. |
| **3.4c Auth + sync seam** ✅ | When `VITE_API_URL` is set: `RequireAuth` around main shell; client checks JWT `exp`; missing/expired token → `/login`. Shared HTTP helper: `401` → clear token + redirect `/login`. No manual logout button yet. Snapshot Bearer wiring lands in **3.3b**; session check via **3.3d** on `/auth/session` — not a second dogs/events cache. |
| **3.5 Sync minimal** | Last-write-wins when asked; not simultaneous editing. No social network. RxDB/IndexedDB only if localStorage later proves too small (photos, many devices). |

### G4 — PWA

After HTTPS (host from G3 or Pages). Separate from backend work.

| Slice | What |
| --- | --- |
| **4.1 Base** | `vite-plugin-pwa` + manifest/icons, installable skeleton; verify on iPhone Add to Home Screen. |
| **4.2 Polish** | Offline-ish UX, install flow, mobile polish from feedback. |

### Process rules (all goals)

- Commits only when explicitly asked; pre-commit hooks already run typecheck/test/lint.
- Code/repo style aligned with Iron Man 2.0.
- Mockups = starting base; visuals change with feedback.
- No Next.js / GraphQL / heavy UI kits unless requested.
- In G1, API is workspace boundary only; real API logic from **G3.1**.
- Secrets only in local `.env` / host env — never commit.

### Stack (agreed)

| Layer | Choice |
| --- | --- |
| App | Vite + React + TypeScript |
| Routing | React Router |
| Styling | CSS variables + CSS Modules |
| PWA | vite-plugin-pwa (**G4**; not G1) |
| Client domain data | **localStorage** (thin adapter). RxDB later only if the app outgrows this |
| Server/HTTP cache (G3.3) | TanStack Query for non-domain requests only |
| Backend (G3) | Express + MongoDB Atlas |
| Auth (G3.4) | JWT on API; short login/password screen on web; credentials in host env only |
| Repo | Monorepo (`web` + `api`) |

Personal dog calendar: monorepo, localStorage local-first (many dogs, events with type walk/training; offline notes as a backup path), Jest/TDD + husky + GHA from the start, Express/Mongo + JWT auth in G3, PWA in G4, Query later without duplicating domain state.

## Status

**Development**
