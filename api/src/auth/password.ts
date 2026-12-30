import bcrypt from "bcrypt"
import type { AuthConfig } from "./types.js"

export async function verifyPassword(
    auth: AuthConfig,
    password: string,
): Promise<boolean> {
    if (auth.passwordHash) 
        return bcrypt.compare(password, auth.passwordHash)
    

    if (auth.passwordPlain) 
        return password === auth.passwordPlain
    

    return false
}