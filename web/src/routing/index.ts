/** Vite `base` without trailing slash; empty when the app is served from domain root. */
export function routerBasename(): string {
    const raw =
        typeof import.meta.env !== "undefined"
            ? import.meta.env.BASE_URL
            : "/"

    return (raw ?? "/").replace(/\/$/, "")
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
        return pathname.slice(base.length) || "/"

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