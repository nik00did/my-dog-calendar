import cors from "cors"
import express from "express"
import { isAllowedOrigin } from "./cors.js"

export function createApp(): express.Express {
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
    app.use(express.json())

    app.get("/health", (_req, res): void => {
        res.status(200).json({
            ok: true,
            db: "down",
        })
    })

    return app
}
