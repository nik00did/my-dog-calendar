/** Vite only inlines `import.meta.env.VITE_*` for static property access. */
export function trimViteEnvValue(raw: string | undefined): string {
    return typeof raw === "string" ? raw.trim() : ""
}

export function readViteApiUrlFrom(
    env: { VITE_API_URL?: string } | undefined,
): string {
    if (env === undefined)
        return ""

    return trimViteEnvValue(env.VITE_API_URL)
}

/** Vite inlines `import.meta.env`, not `import.meta` then `.env`. */
export function viteMetaEnv(
    env: { VITE_API_URL?: string } | undefined = import.meta.env,
): { VITE_API_URL?: string } | undefined {
    if (typeof env === "undefined")
        return undefined

    return env
}

const api = {
    get url(): string {
        return readViteApiUrlFrom(viteMetaEnv())
    },
}

export default api