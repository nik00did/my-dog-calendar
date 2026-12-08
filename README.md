# My Dog Calendar

Personal dog-walk calendar (mobile-first PWA). Monorepo: `web` + `api`.

## Layout

| Package | Role |
| --- | --- |
| `web/` | Vite + React + TypeScript app |
| `api/` | Stub for Express + Mongo (later, G3) |

## Scripts (root)

```bash
npm install
npm run dev          # web (Vite)
npm run typecheck
npm run lint
npm run test
npm run test:coverage
npm run build
```

Pre-commit (Husky): typecheck → test → lint.

CI (GitHub Actions on PR / `main`): typecheck → lint → test:coverage → build.  
Pages deploy is deferred until the app is ready for real use.

## App structure (web)

- `shared/ui` — Atomic Design (atoms → templates)
- `screens` — Home / Calendar / Dogs / Notes
- `shells` — mobile tabs (&lt;1024px) / desktop sidebar (≥1024px)
- `theme` — design tokens + `light-glass` (extensible)

Default route: **Home** (`/`).

## Status

**G1.4** — App shell + architecture. Next: G1.5 PWA base.
