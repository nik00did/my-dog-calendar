import { act, renderHook } from "@testing-library/react"
import { usePreferDesktopShell } from "@src/app/hooks/usePreferDesktopShell.ts"
import { mockMatchMedia } from "../helpers/matchMedia.ts"

describe("usePreferDesktopShell", () => {
    it("tracks desktop preference from matchMedia", () => {
        const media = mockMatchMedia(false)
        const { result, unmount } = renderHook(() => usePreferDesktopShell())

        expect(result.current).toBe(false)

        act(() => {
            media.setMatches(true)
        })

        expect(result.current).toBe(true)
        unmount()
    })

    it("returns false when matchMedia is unavailable", () => {
        Object.defineProperty(window, "matchMedia", {
            configurable: true,
            writable: true,
            value: undefined,
        })

        const { result } = renderHook(() => usePreferDesktopShell())

        expect(result.current).toBe(false)
    })
})
