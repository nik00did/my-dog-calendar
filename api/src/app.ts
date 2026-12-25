import cors from "cors"
import express from "express"
import { isAllowedOrigin } from "./cors.js"
import { parseCalendarSnapshot } from "./snapshot.js"
import type { SnapshotStore } from "./snapshotStore.js"

export type AppDeps = {
    store: SnapshotStore
    isDbConnected: () => boolean
}

export function createApp(deps: AppDeps): express.Express {
    const app = express()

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

    app.get("/snapshot", async (_req, res): Promise<void> => {
        const snapshot = await deps.store.load()

        res.status(200).json(snapshot)
    })

    app.put("/snapshot", async (req, res): Promise<void> => {
        const snapshot = parseCalendarSnapshot(req.body)

        if (!snapshot) {
            res.status(400).json({
                ok: false,
                error: "body must be a version 1 calendar snapshot",
            })

            return
        }

        const saved = await deps.store.save(snapshot)

        res.status(200).json(saved)
    })

    return app
}
