/** Vite only inlines `import.meta.env.VITE_*` for static property access. */
export function trimViteEnvValue(raw: string | undefined): string {
    return typeof raw === "string" ? raw.trim() : ""
}

export function readViteApiUrl(): string {
    if (typeof import.meta.env === "undefined")
        return ""

    return trimViteEnvValue(import.meta.env.VITE_API_URL)
}

const api = {
    get url(): string {
        return readViteApiUrl()
    },
}

export default api