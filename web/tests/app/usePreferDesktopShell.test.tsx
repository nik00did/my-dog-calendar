import { act, renderHook } from "@testing-library/react"
import usePreferDesktopShell from "@src/app/hooks/usePreferDesktopShell"
import {
    canUseMatchMedia,
    readPreferDesktop,
} from "@src/app/hooks/usePreferDesktopShell/helpers.ts"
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

describe("usePreferDesktopShell helpers", () => {
    it("reports whether matchMedia can be used", () => {
        mockMatchMedia(true)
        expect(canUseMatchMedia()).toBe(true)

        Object.defineProperty(window, "matchMedia", {
            configurable: true,
            writable: true,
            value: undefined,
        })
        expect(canUseMatchMedia()).toBe(false)
    })

    it("reads the current desktop preference", () => {
        mockMatchMedia(true)
        expect(readPreferDesktop("(min-width: 1024px)")).toBe(true)

        Object.defineProperty(window, "matchMedia", {
            configurable: true,
            writable: true,
            value: undefined,
        })
        expect(readPreferDesktop("(min-width: 1024px)")).toBe(false)
    })
})
