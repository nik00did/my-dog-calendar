import { THEME_IDS } from "./constants.ts"
import type { ThemeId } from "./types.ts"

export function isThemeId(value: string): value is ThemeId {
    return (THEME_IDS as readonly string[]).includes(value)
}
