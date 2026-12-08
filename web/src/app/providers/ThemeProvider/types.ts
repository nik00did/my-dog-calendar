import type { ReactNode } from "react"
import type { ThemeId } from "@src/theme/theme.ts"

export type ThemeContextValue = {
    themeId: ThemeId
    setThemeId: (themeId: ThemeId) => void
}

export type ThemeProviderProps = {
    children: ReactNode
    initialThemeId?: ThemeId
}
