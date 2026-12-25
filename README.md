# My Dog Calendar

Personal dog-walk calendar (mobile-first PWA). Monorepo: `web` + `api`.

## Layout

| Package | Role |
| --- | --- |
| `web/` | Vite + React + TypeScript app |
| `api/` | Express API (G3.1: health + CORS; Mongo later) |

## Scripts (root)

```bash
npm install
npm run dev          # web (Vite)
npm run dev:api      # Express, default :3000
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

API health: `GET http://localhost:3000/health` → `{ ok: true, db: "down" }` until Mongo (G3.2).

## App structure (web)

- `shared/ui` — Atomic Design (atoms → templates)
- `screens` — Home / Calendar / Dogs / Notes
- `shells` — mobile tabs (&lt;1024px) / desktop sidebar (≥1024px)
- `theme` — design tokens + `light-glass` (extensible)

Default route: **Home** (`/`).

## Status

**G3.1** — Base Express API (health, CORS, tests, CI). Next: G3.2 Express + Mongo, or continue G2 Event CRUD.
