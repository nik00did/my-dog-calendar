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

export function viteMetaEnv(
    meta: { env?: { VITE_API_URL?: string } } = import.meta,
): { VITE_API_URL?: string } | undefined {
    if (typeof meta.env === "undefined")
        return undefined

    return meta.env
}

const api = {
    get url(): string {
        return readViteApiUrlFrom(viteMetaEnv())
    },
}

export default api