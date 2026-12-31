/** Vite `base` without trailing slash; empty when the app is served from domain root. */
export function normalizeRouterBasename(raw: string | undefined): string {
    return (raw ?? "/").replace(/\/$/, "")
}

export function stripPathAfterBase(pathname: string, baseLength: number): string {
    const stripped = pathname.slice(baseLength)

    return stripped || "/"
}

export function viteBaseUrl(
    meta: { env?: { BASE_URL?: string } } = import.meta,
): string | undefined {
    if (typeof meta.env === "undefined")
        return undefined

    return meta.env.BASE_URL
}

export function routerBasename(): string {
    return normalizeRouterBasename(viteBaseUrl() ?? "/")
}

/** Strip GitHub Pages project prefix so React Router sees in-app paths. */
export function stripRouterBasename(
    pathname: string,
    base = routerBasename(),
): string {
    if (!base)
        return pathname

    if (pathname === base)
        return "/"

    const prefix = `${base}/`

    if (pathname.startsWith(prefix))
        return stripPathAfterBase(pathname, base.length)

    return pathname
}

/** Full browser URL path (for `location.assign`) including Vite base. */
export function resolveAppUrl(
    routerPath: string,
    base = routerBasename(),
): string {
    const path = routerPath.startsWith("/") ? routerPath : `/${routerPath}`

    if (!base)
        return path

    return `${base}${path}`
}