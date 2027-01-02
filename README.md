# My Dog Calendar

Personal dog-walk calendar (mobile-first PWA). Monorepo: `web` + `api`.

## Layout

| Package | Role |
| --- | --- |
| `web/` | Vite + React + TypeScript app (localStorage + snapshot sync) |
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
Pages deploy (`.github/workflows/pages.yml`) runs on `main`: static `web` with `VITE_API_URL` baked at build time.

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
Monorepo includes both web and API; Express/Mongo is **G3**, PWA is **G4**.

### Release v1 scope

First public use = **calendar flow + Home next event**, backed by **snapshot sync** (localStorage + `GET`/`PUT /snapshot`). No separate REST per entity.

| In v1 | Out of v1 (later slices) |
| --- | --- |
| **Calendar** — month grid, occupancy dots (2.1 ✅) | **Dogs** / **Notes** tabs (placeholders only) |
| **Day preview** — list / schedule, delete (2.2c ✅) | **2.4** — my dogs + dog friends CRUD, friend profile |
| **Event create / edit** — form fields persisted locally (2.2 / 2.2b ✅) | **2.5** — post-event log, Notes journal |
| **Home** — soonest upcoming event from store; edit → calendar (2.3 ✅ for v1) | **2.6** — desktop split layout |
| **Login + JWT** when `VITE_API_URL` is set (3.4b / 3.4c ✅) | Home **dog-friends carousel** (hidden until 2.4; mocks today) |
| **API** — `health`, `auth`, whole-document snapshot (3.1–3.2, 3.4a ✅) | Form **Friends** select — UI only; `dogFriendIds` not saved until 2.4 |
| | **2.2d** saved locations (v1.3) — event form still free-text name + link |

**Screen flow (v1):** Home ↔ Calendar → day preview → new/edit event. All product reads/writes go through one `CalendarSnapshot` (`version: 1`) in localStorage; with API, the same JSON is one Mongo document per owner (`sub`, usually `owner`).

**Data in v1:** primarily **`events[]`** (type, dateTime, duration/travel, location, notes, status, timestamps). **`myDogs`** / **`dogFriends`** stay empty arrays in practice until **2.4** — the schema and API already accept them.

**API surface for v1:** no new routes. `PUT /snapshot` replaces the full document (last-write-wins). Browser never talks to Atlas.

**Minimal sync (G3.3b + 3.5):** UI reads/writes **localStorage** first. If `VITE_API_URL` is set:

- Each mutation: write local, then `PUT` the whole snapshot when online.
- Failed `PUT`: local stays; retry on the next mutation or the next app open (login / init).
- After login / app init: `GET /snapshot` hydrates local **only if there are no pending (unsynced) local edits**. If pending: `PUT` local first; `GET` must not overwrite them.
- Offline: local only.

Not multi-device conflict resolution (~two phones, not simultaneous). These rules land in **3.3b**; **3.5** documents them and adds adapter tests — do not invent new behavior there.

**PWA (G4):** **4.1** shipped with **v1.2** (`vite-plugin-pwa`, manifest, icons on GitHub Pages HTTPS). **4.2** is polish after real iPhone use.

### v1 implementation order

v1 is **deployed** (releases **v1.1**, **v1.2**). **3.3d** stayed out of v1.

| Step | Slice | Why |
| --- | --- | --- |
| 1 | **3.3a** ✅ | Async `CalendarStore`, single app-level instance — screens stop creating their own adapter |
| 2 | **3.3b** ✅ | Hydrate + `PUT` via `apiFetch` / Bearer; hook after login; **apply the v1 LWW rules above** (do not GET-overwrite pending local) |
| 3 | **3.3c** ✅ | Loading / saving UI so calendar is not empty before first `GET` |
| 4 | **3.5** ✅ | Write down those same LWW rules + adapter tests (failed `PUT`, hydrate vs pending local). Do not invent new behavior |
| 5 | **3.3d** (deferred) | **Not in v1.** TanStack Query for `GET /health`, `GET /auth/session` **indicators only** — must not gate `RequireAuth`. WIP saved locally: git stash **`G33, health check`** (apply when needed). |
| 6 | **Local gate** ✅ | `dev:stack`, `VITE_API_URL` in `web/.env.local`, login, CRUD events → see `events` in Mongo |
| 7 | **First deployment** ✅ | Atlas → Render API → Pages build with `VITE_API_URL` + `WEB_ORIGINS` (below) |
| 8 | **4.1** ✅ | PWA manifest / icons on HTTPS (v1.2) |

Historical **G2** order for calendar UI is done (2.1 → 2.2 → 2.2b → 2.2c; 2.3 next-event for v1). **Next:** **v1.3** (one batch).

**v1 release path (done):** skipped **3.3d** → **local gate** → **first deployment** → **4.1**.

**Deferred from v1 (git stash, now in v1.3 as task 8):** slice **3.3d** — stash message **`G33, health check`**. Restore with `git stash list`, then `git stash apply` (or `pop`) on a branch; finish tests/typecheck, then mark 3.3d done in this plan.

### Release v1.3 scope

Next public batch after **v1.2**. Ship **together** (one release), not as separate deploys. Still one `CalendarSnapshot` document — **no new REST routes**; schema + parser + UI change together.

| In v1.3 | Out of v1.3 |
| --- | --- |
| **2.4** Dogs / Pack — my dogs + friends list, CRUD, friend profile | **2.5** — post-event log, Notes journal |
| **2.2d** Saved locations — favorite place catalog + event-form picker | **2.6** — desktop split layout |
| **2.2e** Copy location URL — AddressLink copy button when a link is present | **4.2** — PWA polish after real iPhone use |
| **2.1a** Monday-first week — month grid starts on Monday (no locale/setting) | |
| Same snapshot sync (GET/PUT `/snapshot`, v1 LWW) | Native share sheet, copy on the event form, AddressLink in schedule blocks, toasts |
| **Version bump** (micro) — `package.json` `0.1.0` → `1.2.0` now, `1.3.0` on ship | |
| **3.3d** Health Query — indicators only; apply stash `G33, health check` | |

**v1.3 work order** (one batch):

| # | Task | Why |
| --- | --- | --- |
| 0 | **Version** `0.1.0` → **`1.2.0`** ✅ | Catch up `package.json` to the **already shipped** GitHub release. Same files, no product change. |
| 1 | **2.2d** schema ✅ | `locations[]` on snapshot + API parser + store, before any form UI |
| 2 | **2.2d** event-form UI ✅ | Dropdown of saved places; plus reveals name + link under the dropdown; Add location saves the catalog row |
| 2e | **2.2e** Copy location URL ✅ | Generic `LinkCopyButton` on `AddressLink`; Home and day list inherit it. No `href` → no button |
| 2f | **2.1a** Monday-first calendar | Weekday row Mon–Sun; grid padded from Monday. Hardcoded; no locale or user setting |
| 3 | **2.4a** Dogs list | Replace `/dogs` placeholder (My dogs + Dog friends) |
| 4 | **2.4b** Dogs CRUD | Create/edit/delete; persist via existing store |
| 5 | **2.4c** Friend profile | Mockup D: traits, ratings, walk notes from events |
| 6 | **2.4d** Wire-in | Event form ids + Home carousel + See all → `/dogs` |
| 7 | **Version** `1.2.0` → **`1.3.0`** | Same files as #0, but this is the **new** release number when the batch ships |
| 8 | **3.3d** Health Query | Restore stash **`G33, health check`**. TanStack Query for `GET /health` + `GET /auth/session` **indicators only** — must not gate `RequireAuth` |

**0 vs 7:** both are npm `version` in root / `web/package.json` / `api/package.json` / `package-lock.json`. **#0** writes the number that is already live (**1.2.0**) so the repo stops lying (`0.1.0`). **#7** writes the next release (**1.3.0**) at the end of this batch. Snapshot field `version: 1` is the data contract — do not bump that.

**3.3d (task 8):** WIP is local git stash **`G33, health check`**. Apply on a branch, finish tests/typecheck. Query is **not** a second cache of dogs/events. `RequireAuth` stays on local JWT `exp`; a failed `/auth/session` must not force `/login`.

**2.2d Saved locations** (schema + API contract + UI — treat as one slice):

Today each event stores free-text `location` + `locationLink` on the form. That path stays: you can still add a place that is not in the list. What is missing is a **reusable catalog** so the same park is not retyped every time.

- **Data:** add `locations[]` on `CalendarSnapshot` (`id`, `name`, `link`). Same JSON in localStorage and Mongo. Parser must accept old documents with no `locations` (treat as `[]`). Do not add a locations collection or extra HTTP endpoints — `PUT /snapshot` already replaces the whole document.
- **Event link:** picking a saved place writes the chosen **name + link onto the event** (keep today’s `location` / `locationLink` so Home, day preview, and AddressLink stay unchanged). Optional `locationId` on the event is only for prefill / which favorite is selected. Deleting or renaming a favorite must not blank past events.
- **Store:** `saveLocation` / `removeLocation` on `CalendarStore`, same local-then-PUT path as dogs/events.
- **UI (event create/edit):** default control is a **dropdown of saved locations** (plus none). If the place is new: **Add new location** reveals the current two fields (name + link); Save adds that row to `locations[]` and selects it. Empty catalog is fine — only the add-new path.
- **Out of 2.2d:** map picker, geocoding, sharing places across users, a separate Locations tab.

Design the snapshot shape **before** the form: web `domain` types, API `parseCalendarSnapshot`, and adapter tests must agree, or old clients / old Mongo docs will 400 on `PUT`.

**2.2e Copy location URL** (UI only — no schema or API):

Home and day-preview list already render places through `AddressLink` (`label` + optional `href`). What is missing is a way to copy that URL (Maps link or resolved search URL) to send it elsewhere.

- **UI:** `AddressLink` composes the generic `LinkCopyButton` molecule after the location label. Small icon button copies `href` to the clipboard. Finger-sized hit target (~44px), visually quiet (muted glyph, not the accent `Button` icon circle). `aria-label` plus a short `aria-live` “copied” confirmation — no toast system. Reuse `LinkCopyButton` next to any other URL later; do not fork a location-only copy control.
- **When:** button only if `href` is set. Location name without a link stays text-only, same as today. Call sites already pass `href` only when `locationLink` exists; they do not change contract.
- **Copy value:** the resolved URL already on `href` (absolute `https://…` as stored, or Google Maps search from `resolveLocationHref`). Do not copy the place name. `AddressLink` stays presentational — no domain import.
- **Out of 2.2e:** native share sheet, copy control on the event-form `LocationBlock` inputs, swapping schedule blocks to `AddressLink`, a global toast.

**2.1a Monday-first week** (UI only — no schema or API):

Month grid today is Sunday-first (`WEEKDAY_LABELS` + `buildMonthGrid` via `Date.getDay()`). Switch the default to **Monday** so the weekday row is Mon–Sun and padded cells align to Monday. Hardcoded; no locale, config, or `weekStartsOn` prop. Day-preview titles (“Sunday, May 17”) stay as they are.

### First deployment (web + API + database) ✅

Done for v1 (Pages + Render + Atlas). GitHub Pages cannot run Express. Typical split: **static web** + **Render Web Service** + **MongoDB Atlas**. Click-path lives in the personal Cursor playbook (Web + API + Mongo), not in this repo. API env reference: `api/README.md`.

1. **Atlas** — cluster, DB user, Network Access for the API host, `MONGODB_URI` with DB name in the path.
2. **Render** — build from **repo root**: `npm ci && npm run build:api`; start: `npm run start:api`. Env: `MONGODB_URI`, `JWT_SECRET`, `AUTH_USERNAME`, `AUTH_PASSWORD` (or `AUTH_PASSWORD_HASH`), optional `JWT_EXPIRES_IN`, **`WEB_ORIGINS`** = Pages **origin** (`https://<user>.github.io`, no `/<repo>`).
3. **Smoke** — `GET https://<api>/health` → `{ "ok": true, "db": "up" }`; login + `GET /snapshot` with Bearer.
4. **GitHub Pages** ✅ — workflow deploys `web` on `main`; secret **`VITE_API_URL=https://<api>`** is baked at build time.
5. **Do not** use `AUTH_DISABLED` on a public API. Secrets only in host env / CI — never commit.

Local preflight: `cp api/.env.example api/.env`, `web/.env.local` with `VITE_API_URL=http://localhost:3000`, `npm run dev:stack` (or `dev:all` if Mongo is already up).

UI mockups are a starting visual base (Apple-like light/glass), not pixel-perfect — iterate with feedback.

Reference style / tooling: Iron Man game v2.0 + Web + API + Mongo playbook.

### G1 — Foundation (monorepo + DX + shell)

Skeleton like Iron Man 2.0: workspaces, quality from day one, empty app shell.

| Slice | What |
| --- | --- |
| **1.1 Monorepo scaffold** ✅ | Root npm workspaces: `web/` + stub `api/` (package/folder + README stub, no logic). Root scripts: `dev`, `lint`, `typecheck`, `test`, `build`. |
| **1.2 Tooling** ✅ | ESLint + Prettier + TS in Iron Man style. **Husky pre-commit**: typecheck → test → lint. **Jest** in `web` (TDD-oriented, coverage threshold aiming ~100%). |
| **1.3 CI** ✅ | GitHub Actions: typecheck, lint, test(+coverage), build on PR/`main`. Pages workflow deploys `web` from `main`. |
| **1.4 App shell** ✅ | React Router + Atomic Design (`shared/ui`) + theme tokens (`light-glass`) + Home/Calendar/Dogs/Notes placeholders. Shells: mobile tabs (&lt;1024) / desktop sidebar (≥1024). Default route: Home. See `.cursor/architecture.md`. |
| **1.5** | _Skipped._ PWA base moved to **G4** — needs a hosted HTTPS app (iPhone Add to Home Screen). Desktop Chrome install is not a useful proxy. |
| **1.6 Data contracts** ✅ | Domain types + thin **`localStorage`** adapter (one JSON document + version). Offline is a **backup path**: write a walk note without network, then push to Mongo when online — not a full multi-device/conflict product. At most ~two phones, not simultaneous. No RxDB / IndexedDB / TanStack Query / Redux in this slice (RxDB only if usage later outgrows localStorage). Entities: **`myDogs`** (always a list — owner has **several** dogs; never a singleton) · **`dogFriends`** (many) · **`events`** (`CalendarEvent`, not `Walk` / not DOM `Event`). `CalendarEvent.type`: `"walk"` \| `"training"` (extensible; default `"walk"`). Fields: id, dateTime (ISO), optional location, **`myDogIds[]`** + **`dogFriendIds[]`**, status planned/done, notes, takeaways, optional mood great/okay/tricky, createdAt/updatedAt. Notes live on the event; profiles aggregate events that include that dog. Same store interface later for the API client. |

**Suggested start order (greenfield):** 1.1 → 1.2 → 1.3 → 1.4 → **1.6** → 2.1 → **2.2 persist** → **3.3a** → **3.4a** → **3.3b** (snapshot HTTP with Bearer + v1 LWW) → **3.4b** → **3.4c** → **3.3c** (optional 3.3d with 3.3c, not a login gate) → 2.2b / **2.2c** / 2.3 data / 2.4 → **3.5** (tests of those rules) → first deployment → G4 (PWA once the app is on HTTPS). **Current repo:** v1 is live (calendar + auth + snapshot sync + PWA **4.1**). Next: **v1.3** (**2.4** Dogs / Pack + **2.2d** saved locations + **2.2e** copy location URL + **2.1a** Monday-first week + **3.3d** + version bump). Do not expose an unauthenticated snapshot on a public API.

### G2 — Core product (local-first UX)

Working app on **localStorage**: CRUD + main screens from mockups (refined via feedback).  
Tabs stay **Home · Calendar · Dogs · Notes** (no Today tab). Home UI is TBD — do not block on it. Go slowly; each slice is designed in place, not rushed.

Calendar visual polish (cells, gradient, tab bar) stays in 2.1 — do not reopen height/PWA work here.

| Slice | What |
| --- | --- |
| **2.1 Calendar UI** ✅ | Month grid first (mockup A, minus Week/Month toggle and dog chips): prev/next, month title, today highlight, occupancy dots (`walk` blue / `training` green). Reads the store (empty is fine). Full-width, responsive. Any day opens day preview. |
| **2.1a Monday-first week** | **v1.3.** Month grid and weekday labels start on Monday. Hardcoded; no locale or user setting — details in **Release v1.3**. |
| **2.2 Event create (local)** ✅ | Create-form UI (`/calendar/new`, plus / day click). Save writes `createCalendarEvent` → `store.saveEvent`. Date+time → `dateTime` (local ISO). Default `type: "walk"`, `status: "planned"`. Location/notes from the form. Mock friends are not written to `dogFriendIds` (2.4). After Save → `/calendar`; occupancy from a live snapshot. Store stays **sync**. |
| **2.2b Event edit** ✅ | Same screen, `/calendar/:eventId/edit`. Until **2.2c**: occupied day → earliest event on that day; plus / empty day stay create. Prefill from `store.load().events` by id. Missing id → back to calendar. Upsert via `saveEvent`. Edit: Delete (left) removes the event then returns to calendar; Save stays on the right. Create has no Delete. |
| **2.2c Day preview** ✅ | Cell click → `/calendar/day/:date` (schedule + list toggle in header). Schedule: full 0–23 hour grid (scrollable, scroll focuses first event); one hour row per event block. Full height between header and tab bar. Empty day + Add; header plus → create with that date. Event tap → edit; list Edit / Delete inline (any date, including past). Calendar plus stays create. Replaces occupied→edit / empty→create. |
| **2.3 Home** ✅ (v1) | Pack hub; not a Today tab. **Next event** reads the store: soonest `dateTime` ≥ now (empty card if none); tap through to edit. **v1:** enough for release. Friends carousel **disabled** until **2.4** (`isDisabledDogFriendSection`). |
| **2.2d Saved locations** ✅ | **v1.3.** Reusable place catalog on the snapshot (`locations[]`: id, name, link). Event form: dropdown of saved places by default; plus reveals name + link under the dropdown, **Add location** appends to the catalog and selects it. Events still store `location` / `locationLink` (copy on pick). Schema + API parser + store in the same slice — details in **Release v1.3**. |
| **2.2e Copy location URL** ✅ | **v1.3.** Generic `LinkCopyButton` molecule; `AddressLink` shows it when `href` is present. Home and day-preview list inherit it; no `href` → no button. No snapshot/API change — details in **Release v1.3**. |
| **2.4 Dogs / Pack** | **v1.3.** **My dogs** (plural) + friends list; create/edit; friend profile (traits, ratings). |
| **2.5 Event log + Notes** | Post-event form (notes, takeaways, mood — walk-first); journal / history from profiles. |
| **2.6 Desktop layout** | Secondary: sidebar/split (mockup F), last; do not block mobile. |

Per slice: tests for storage/domain first, then UI; keep coverage high.

### G3 — Backend (API + Mongo)

Stub `api/` → a real backend. UI stays **local-first** (localStorage); the G3.3 client seam syncs the same snapshot over HTTP. **PWA is G4** (4.1 shipped with v1.2).

| Slice | What |
| --- | --- |
| **3.1 Base backend** ✅ | Lift the stub into a real Express app: health, env, CORS, `dev`/`typecheck`/`test` scripts, CI for `api`. No Atlas yet. |
| **3.2 Express + Mongo** ✅ | Playbook path: in-memory → Mongo → CORS → Render + Atlas. |
| **3.3a Async store port** ✅ | `CalendarStore` methods return `Promise`. localStorage adapter wraps sync in `Promise.resolve`. One app-level store; screens do not construct the adapter themselves. |
| **3.3b Snapshot HTTP** ✅ | `config.api.url` from `VITE_API_URL`. GET/PUT `/snapshot` through the same store interface. UI reads **localStorage** only. Online: GET hydrates local **only when nothing is pending**; pending local → PUT first, GET does not overwrite. Save writes local then PUTs the whole document. Failed PUT → keep local, retry later. Offline: local only. Browser never talks to Atlas. |
| **3.3c Loading UI** ✅ | Spinner atom + LoadingState molecule. Calendar shows loading while the snapshot hydrates; create form shows saving. Empty occupancy until load resolves. |
| **3.3d Health (Query)** | **v1.3 task 8.** **TanStack Query** only for non-domain HTTP (`GET /health`, `GET /auth/session`, etc.) — not a second cache of dogs/events. Apply stash **`G33, health check`**. **Must not gate the shell:** `RequireAuth` stays on local JWT `exp`. Network failure on `/auth/session` must not force `/login`. |
| **3.4a JWT auth (API)** ✅ | Env: `JWT_SECRET`, `JWT_EXPIRES_IN`, `AUTH_USERNAME`, `AUTH_PASSWORD` or `AUTH_PASSWORD_HASH`. Optional `AUTH_DISABLED` for local only. `POST /auth/login` → JWT; `GET /auth/session` (Bearer). Middleware on `GET`/`PUT /snapshot` when auth is on. Calendar Mongo `_id` = JWT `sub` (single owner id, e.g. `owner`), not `"default"`. Migrate existing `default` doc once if needed. Tests: login + 401/200 on snapshot. Deps: `jsonwebtoken`, bcrypt. |
| **3.4b Login UI (web)** ✅ | Route `/login` outside tab shell (`light-glass`, `TextInput` + `password`, `Button`). `web/src/auth/`: token storage (`config.auth.storageKey`), `login()`, `Authorization` helper for API calls. On success → `from` query or `/`. Extend `TextInput` type with `password`. Tests: form + token persistence. |
| **3.4c Auth + sync seam** ✅ | When `VITE_API_URL` is set: `RequireAuth` around main shell; client checks JWT `exp`; missing/expired token → `/login`. Shared HTTP helper: `401` → clear token + redirect `/login`. No manual logout button yet. Snapshot Bearer wiring lands in **3.3b**. **`GET /auth/session` (3.3d) is optional UI/health — not the session gate.** Valid local JWT → enter the app without network. |
| **3.5 Sync minimal** ✅ | Tests + short write-up of the v1 LWW rules from **Minimal sync** / **3.3b** (hydrate vs pending local, failed PUT). Documented in `.cursor/architecture.md` (storage / v1 snapshot sync); adapter tests in `web/tests/storage/syncPending.test.ts` and `syncingCalendarStore.test.ts`. Last-write-wins when asked; not simultaneous editing. No social network. RxDB/IndexedDB only if localStorage later proves too small (photos, many devices). |

### G4 — PWA

On GitHub Pages HTTPS. Separate from backend work. **4.1** is in v1.2; **4.2** waits on real-device feedback.

| Slice | What |
| --- | --- |
| **4.1 Base** ✅ | `vite-plugin-pwa` + manifest/icons, installable skeleton on GitHub Pages HTTPS (shipped in **v1.2**). |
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

**Development** — v1 already deployed (GitHub Pages + Render API + Atlas). Releases **v1.1** and **v1.2** are live (v1.2 includes PWA **4.1**). **Next release: v1.3** (one batch: **2.4** Dogs/Pack + **2.2d** saved locations + **2.2e** copy location URL + **2.1a** Monday-first week + **3.3d** Health Query + **version bump**). Later: **2.5**, **2.6**; optional **4.2**.
