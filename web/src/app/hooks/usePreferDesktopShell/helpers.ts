export function canUseMatchMedia(): boolean {
    return typeof window !== "undefined" && typeof window.matchMedia === "function"
}

export function readPreferDesktop(mediaQuery: string): boolean {
    if (!canUseMatchMedia())
        return false

    return window.matchMedia(mediaQuery).matches
}
