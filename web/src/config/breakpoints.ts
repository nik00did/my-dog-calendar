const shellPx = 1024

const breakpoints = {
    shellPx,
    shellDesktopMediaQuery: `(min-width: ${shellPx}px)`,
} as const

export default breakpoints
