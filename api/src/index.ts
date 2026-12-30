import "dotenv/config"
import { createApp } from "./app.js"
import { loadAuthConfig } from "./auth/config.js"
import { connectDb, isDbConnected } from "./db/connect.js"
import { createMongoSnapshotStore } from "./db/mongoSnapshotStore.js"

const PORT = Number(process.env.PORT) || 3000
const mongoUri = process.env.MONGODB_URI

if (!mongoUri) {
    console.error("MONGODB_URI is required. Copy api/.env.example to api/.env")
    process.exit(1)
}

try {
    await connectDb(mongoUri)
    console.log("@my-dog-calendar/api connected to MongoDB")
} catch (error) {
    console.error("@my-dog-calendar/api failed to connect to MongoDB", error)
    process.exit(1)
}

let auth

try {
    auth = loadAuthConfig()
} catch (error) {
    console.error(
        "@my-dog-calendar/api auth config error:",
        error instanceof Error ? error.message : error,
    )
    process.exit(1)
}

const app = createApp({
    store: createMongoSnapshotStore(),
    isDbConnected,
    auth,
})

app.listen(PORT, (): void => {
    console.log(`@my-dog-calendar/api listening on port ${PORT}`)
})
