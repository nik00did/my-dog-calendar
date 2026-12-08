import { useEffect, useState } from "react"
import config from "@src/config"

function readPreferDesktop(mediaQuery: string): boolean {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function")
        return false

    return window.matchMedia(mediaQuery).matches
}

export function usePreferDesktopShell(
    mediaQuery: string = config.breakpoints.shellDesktopMediaQuery,
): boolean {
    const [preferDesktop, setPreferDesktop] = useState(() =>
        readPreferDesktop(mediaQuery),
    )

    useEffect(() => {
        if (typeof window === "undefined" || typeof window.matchMedia !== "function")
            return

        const media = window.matchMedia(mediaQuery)
        const onChange = () => {
            setPreferDesktop(media.matches)
        }

        onChange()
        media.addEventListener("change", onChange)

        return () => {
            media.removeEventListener("change", onChange)
        }
    }, [mediaQuery])

    return preferDesktop
}
