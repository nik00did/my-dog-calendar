# `@my-dog-calendar/api`

Express API for My Dog Calendar (plan **G3**).

**3.1** is the base server only: health, env, CORS, test/build scripts.  
MongoDB Atlas, domain routes, and the web client seam come in later G3 slices.  
The browser never talks to Atlas — this package will be the only Mongo client.

## Scripts

```bash
npm run dev -w api        # tsx watch, default :3000
npm run typecheck -w api
npm run test -w api
npm run build -w api      # tsc → dist/
npm run start -w api      # node dist/index.js
```

From the repo root: `npm run dev:api`, `npm run test:api`, `npm run build:api`, `npm run start:api`.

## Env

Copy `.env.example` to `.env` if you need non-default values. Do not commit `.env`.

| Variable | Required | Notes |
| --- | --- | --- |
| `PORT` | no | Defaults to `3000` |
| `WEB_ORIGINS` | no | Extra CORS origins (comma-separated). Local Vite (`localhost` / `127.0.0.1`, ports 5173–5199) is always allowed. |

`MONGODB_URI` is not used yet (G3.2).

## Health

`GET /health` → `{ "ok": true, "db": "down" }` until Mongo is wired in G3.2.
