import cors from "cors"
import express from "express"
import { createRequireAuth, resolveOwnerSub, type OwnerRequest } from "./auth/middleware.js"
import { signAccessToken, verifyAccessToken, bearerTokenFromHeader } from "./auth/jwt.js"
import { verifyPassword } from "./auth/password.js"
import type { AuthConfig } from "./auth/types.js"
import { isAllowedOrigin } from "./cors.js"
import { parseCalendarSnapshot } from "./snapshot.js"
import type { SnapshotStore } from "./snapshotStore.js"

export type AppDeps = {
    store: SnapshotStore
    isDbConnected: () => boolean
    auth: AuthConfig
}

function parseLoginBody(
    body: unknown,
): { username: string; password: string } | undefined {
    if (typeof body !== "object" || body === null)
        return undefined

    const { username, password } = body as Record<string, unknown>

    if (typeof username !== "string" || typeof password !== "string")
        return undefined

    if (!username.trim() || !password)
        return undefined

    return { username: username.trim(), password }
}

export function createApp(deps: AppDeps): express.Express {
    const app = express()
    const requireAuth = createRequireAuth(deps.auth)

    app.use(
        cors({
            origin(
                origin: string | undefined,
                callback: (error: Error | null, allow?: boolean) => void,
            ): void {
                callback(null, isAllowedOrigin(origin))
            },
        }),
    )
    app.use(express.json({ limit: "1mb" }))

    app.get("/health", (_req, res): void => {
        res.status(200).json({
            ok: true,
            db: deps.isDbConnected() ? "up" : "down",
        })
    })

    app.post("/auth/login", async (req, res): Promise<void> => {
        if (deps.auth.disabled) {
            res.status(503).json({
                ok: false,
                error: "auth is disabled",
            })

            return
        }

        const credentials = parseLoginBody(req.body)

        if (!credentials) {
            res.status(400).json({
                ok: false,
                error: "username and password are required",
            })

            return
        }

        if (credentials.username !== deps.auth.username) {
            res.status(401).json({ ok: false, error: "invalid credentials" })

            return
        }

        const valid = await verifyPassword(deps.auth, credentials.password)

        if (!valid) {
            res.status(401).json({ ok: false, error: "invalid credentials" })

            return
        }

        res.status(200).json({
            ok: true,
            token: signAccessToken(deps.auth),
        })
    })

    app.get("/auth/session", (req, res): void => {
        if (deps.auth.disabled) {
            res.status(200).json({
                ok: true,
                authDisabled: true,
            })

            return
        }

        const token = bearerTokenFromHeader(req.header("authorization"))
        const payload = token ? verifyAccessToken(deps.auth, token) : undefined

        if (!payload) {
            res.status(401).json({ ok: false, error: "unauthorized" })

            return
        }

        res.status(200).json({
            ok: true,
            sub: payload.sub,
        })
    })

    const snapshotRouter = express.Router()

    snapshotRouter.get("/", async (req, res): Promise<void> => {
        const ownerSub = resolveOwnerSub(deps.auth, req as OwnerRequest)
        const snapshot = await deps.store.load(ownerSub)

        res.status(200).json(snapshot)
    })

    snapshotRouter.put("/", async (req, res): Promise<void> => {
        const snapshot = parseCalendarSnapshot(req.body)

        if (!snapshot) {
            res.status(400).json({
                ok: false,
                error: "body must be a version 1 calendar snapshot",
            })

            return
        }

        const ownerSub = resolveOwnerSub(deps.auth, req as OwnerRequest)
        const saved = await deps.store.save(ownerSub, snapshot)

        res.status(200).json(saved)
    })

    if (deps.auth.disabled) 
        app.use("/snapshot", snapshotRouter)
    else 
        app.use("/snapshot", requireAuth, snapshotRouter)
    

    return app
}