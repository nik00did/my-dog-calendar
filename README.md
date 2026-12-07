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

## Status

**G1.2** — ESLint, Prettier, Jest (coverage threshold 100%), Husky. Next: G1.3 CI.
