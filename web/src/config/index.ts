import type { AppConfig } from "./types.ts"
import api from "./api.ts"
import auth from "./auth.ts"
import breakpoints from "./breakpoints.ts"
import navigation from "./navigation.ts"
import storage from "./storage.ts"

const config: AppConfig = {
    breakpoints,
    navigation,
    storage,
    auth,
    api,
}

export default config
