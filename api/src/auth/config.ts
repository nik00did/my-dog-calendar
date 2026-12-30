import { OWNER_SUB } from "./constants.js"
import type { AuthConfig } from "./types.js"

function envFlag(name: string): boolean {
    const raw = process.env[name]?.trim().toLowerCase()

    return raw === "1" || raw === "true" || raw === "yes"
}

export function loadAuthConfig(): AuthConfig {
    const disabled = envFlag("AUTH_DISABLED")

    if (disabled) {
        return {
            disabled: true,
            jwtSecret: process.env.JWT_SECRET?.trim() || "auth-disabled-placeholder",
            jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || "7d",
            username: process.env.AUTH_USERNAME?.trim() || "owner",
            passwordPlain: process.env.AUTH_PASSWORD?.trim(),
            passwordHash: process.env.AUTH_PASSWORD_HASH?.trim(),
            ownerSub: OWNER_SUB,
        }
    }

    const jwtSecret = process.env.JWT_SECRET?.trim()
    const username = process.env.AUTH_USERNAME?.trim()
    const passwordPlain = process.env.AUTH_PASSWORD?.trim()
    const passwordHash = process.env.AUTH_PASSWORD_HASH?.trim()

    if (!jwtSecret) 
        throw new Error("JWT_SECRET is required when AUTH_DISABLED is not set")
    

    if (!username) 
        throw new Error("AUTH_USERNAME is required when AUTH_DISABLED is not set")
    

    if (!passwordPlain && !passwordHash) {
        throw new Error(
            "AUTH_PASSWORD or AUTH_PASSWORD_HASH is required when AUTH_DISABLED is not set",
        )
    }

    return {
        disabled: false,
        jwtSecret,
        jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || "7d",
        username,
        passwordPlain: passwordPlain || undefined,
        passwordHash: passwordHash || undefined,
        ownerSub: OWNER_SUB,
    }
}

export function createTestAuthConfig(
    overrides: Partial<AuthConfig> = {},
): AuthConfig {
    return {
        disabled: true,
        jwtSecret: "test-jwt-secret",
        jwtExpiresIn: "1h",
        username: "julnik",
        passwordPlain: "test-password",
        passwordHash: undefined,
        ownerSub: OWNER_SUB,
        ...overrides,
    }
}