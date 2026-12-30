export type AuthConfig = {
    disabled: boolean
    jwtSecret: string
    jwtExpiresIn: string
    username: string
    passwordPlain: string | undefined
    passwordHash: string | undefined
    ownerSub: string
}

export type JwtPayload = {
    sub: string
}