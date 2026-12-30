type ViteEnv = Record<string, string | undefined>

function viteEnv(): ViteEnv {
    const meta = import.meta as ImportMeta & {
        env?: ViteEnv
    }

    return meta.env ?? {}
}

export function readViteEnv(
    name: string,
    env: ViteEnv = viteEnv(),
): string {
    const value = env[name]

    return typeof value === "string" ? value.trim() : ""
}

const api = {
    url: readViteEnv("VITE_API_URL"),
}

export default api