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
npm run build
npm run lint         # placeholder until G1.2
npm run test         # placeholder until G1.2
```

## Status

**G1.1** — monorepo scaffold. Tooling (ESLint, Jest, Husky, CI) comes in G1.2+.
