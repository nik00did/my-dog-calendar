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

## Status

**G3.2** — Express + Mongo snapshot API. Next: G3.3 API client seam, or continue G2 Event CRUD.
