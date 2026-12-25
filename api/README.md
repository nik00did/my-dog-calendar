# `@my-dog-calendar/api`

Express + MongoDB API for My Dog Calendar (plan **G3**).

The browser never talks to Atlas — this package is the only Mongo client.  
Web still uses localStorage until the G3.3 client seam.

## Scripts

```bash
npm run dev -w api        # tsx watch, default :3000
npm run typecheck -w api
npm run test -w api
npm run build -w api      # tsc → dist/
npm run start -w api      # node dist/index.js
```

From the repo root: `npm run dev:api`, `npm run test:api`, `npm run build:api`, `npm run start:api`.

Local Mongo (Homebrew) + both apps: `npm run dev:stack`. If Mongo is already running: `npm run dev:all`.

## Env

Copy `.env.example` to `.env`. Do not commit `.env`.

| Variable | Required | Notes |
| --- | --- | --- |
| `MONGODB_URI` | yes | Local Mongo or Atlas. Include the DB name in the path. |
| `PORT` | no | Defaults to `3000` |
| `WEB_ORIGINS` | no | Extra CORS origins (comma-separated). Local Vite (`localhost` / `127.0.0.1`, ports 5173–5199) is always allowed. |

## Routes

| Method | Path | Body / response |
| --- | --- | --- |
| `GET` | `/health` | `{ ok: true, db: "up" \| "down" }` |
| `GET` | `/snapshot` | `CalendarSnapshot` (empty lists if none stored) |
| `PUT` | `/snapshot` | Body = `CalendarSnapshot` → saved snapshot, or `400` |

`PUT` replaces the whole document (last-write-wins). One calendar document until auth (G3.4).

## Deploy (Render + Atlas)

GitHub Pages cannot run Express. Typical split: static web + this API on Render + MongoDB Atlas.

1. Atlas: free cluster, DB user, Network Access for the API host, URI with DB name in the path
2. Render Web Service from **repo root** (not `api/`):
   - Build: `npm ci && npm run build:api`
   - Start: `npm run start:api`
   - Env: `MONGODB_URI`, optional `PORT`, optional `WEB_ORIGINS`
3. Check `GET /health` → `{ "ok": true, "db": "up" }`

Web `VITE_API_URL` is G3.3 — do not point the browser at Atlas.
