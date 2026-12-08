import breakpoints from "./breakpoints.ts"
import navigation from "./navigation.ts"

const config = {
    breakpoints,
    navigation,
} as const

export type AppConfig = typeof config

export default config
