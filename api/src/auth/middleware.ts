import type { Request, RequestHandler } from "express"
import type { AuthConfig } from "./types.js"
import { bearerTokenFromHeader, verifyAccessToken } from "./jwt.js"

export type OwnerRequest = Request & {
    ownerSub?: string
}

export function createRequireAuth(auth: AuthConfig): RequestHandler {
    return (req, res, next): void => {
        const token = bearerTokenFromHeader(req.header("authorization"))

        if (!token) {
            res.status(401).json({ ok: false, error: "unauthorized" })

            return
        }

        const payload = verifyAccessToken(auth, token)

        if (!payload) {
            res.status(401).json({ ok: false, error: "unauthorized" })

            return
        }

        ;(req as OwnerRequest).ownerSub = payload.sub
        next()
    }
}

export function resolveOwnerSub(auth: AuthConfig, req: OwnerRequest): string {
    if (auth.disabled)
        return auth.ownerSub

    return req.ownerSub ?? auth.ownerSub
}