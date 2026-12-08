import { useEffect, useState } from "react"
import config from "@src/config"
import { canUseMatchMedia, readPreferDesktop } from "./helpers.ts"

function usePreferDesktopShell(
    mediaQuery: string = config.breakpoints.shellDesktopMediaQuery,
): boolean {
    const [preferDesktop, setPreferDesktop] = useState(() =>
        readPreferDesktop(mediaQuery),
    )

    useEffect(() => {
        if (!canUseMatchMedia())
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

export default usePreferDesktopShell