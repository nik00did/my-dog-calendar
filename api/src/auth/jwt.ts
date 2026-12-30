import jwt from "jsonwebtoken"
import type { AuthConfig, JwtPayload } from "./types.js"

export function signAccessToken(auth: AuthConfig): string {
    const payload: JwtPayload = { sub: auth.ownerSub }

    return jwt.sign(payload, auth.jwtSecret, {
        expiresIn: auth.jwtExpiresIn as jwt.SignOptions["expiresIn"],
    })
}

export function verifyAccessToken(
    auth: AuthConfig,
    token: string,
): JwtPayload | undefined {
    try {
        const decoded = jwt.verify(token, auth.jwtSecret)

        if (
            typeof decoded !== "object" ||
            decoded === null ||
            typeof (decoded as JwtPayload).sub !== "string"
        ) 
            return undefined
        

        return { sub: (decoded as JwtPayload).sub }
    } catch {
        return undefined
    }
}

export function bearerTokenFromHeader(
    header: string | undefined,
): string | undefined {
    if (!header?.startsWith("Bearer "))
        return undefined

    const token = header.slice("Bearer ".length).trim()

    return token.length > 0 ? token : undefined
}