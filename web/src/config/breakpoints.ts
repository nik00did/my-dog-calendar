import type { AppBreakpoints } from "./types.ts"

const shellPx = 1024

const breakpoints: AppBreakpoints = {
    shellPx,
    shellDesktopMediaQuery: `(min-width: ${shellPx}px)`,
}

export default breakpoints
