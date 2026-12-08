export const THEME_IDS = ["light-glass"] as const

export type ThemeId = (typeof THEME_IDS)[number]

export const DEFAULT_THEME_ID: ThemeId = "light-glass"

export function isThemeId(value: string): value is ThemeId {
    return (THEME_IDS as readonly string[]).includes(value)
}
