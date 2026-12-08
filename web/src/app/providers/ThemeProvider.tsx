import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react"
import {
    DEFAULT_THEME_ID,
    isThemeId,
    type ThemeId,
} from "@src/theme/theme.ts"

type ThemeContextValue = {
    themeId: ThemeId
    setThemeId: (themeId: ThemeId) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

type ThemeProviderProps = {
    children: ReactNode
    initialThemeId?: ThemeId
}

function ThemeProvider({
    children,
    initialThemeId = DEFAULT_THEME_ID,
}: ThemeProviderProps) {
    const [themeId, setThemeId] = useState<ThemeId>(initialThemeId)

    useEffect(() => {
        document.documentElement.dataset.theme = themeId
    }, [themeId])

    const value = useMemo(
        () => ({
            themeId,
            setThemeId: (next: ThemeId) => {
                if (!isThemeId(next))
                    return

                setThemeId(next)
            },
        }),
        [themeId],
    )

    return (
        <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
    )
}

export function useTheme(): ThemeContextValue {
    const value = useContext(ThemeContext)

    if (!value)
        throw new Error("useTheme must be used within ThemeProvider")


    return value
}

export default ThemeProvider