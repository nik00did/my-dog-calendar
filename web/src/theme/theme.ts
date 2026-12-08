import type { ThemeId } from "./types.ts"

export type { ThemeId } from "./types.ts"

export const THEME_IDS: readonly ThemeId[] = ["light-glass"]

export const DEFAULT_THEME_ID: ThemeId = "light-glass"

export function isThemeId(value: string): value is ThemeId {
    return (THEME_IDS as readonly string[]).includes(value)
}
