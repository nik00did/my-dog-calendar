import "dotenv/config"
import { createApp } from "./app.js"

const PORT = Number(process.env.PORT) || 3000
const app = createApp()

app.listen(PORT, (): void => {
    console.log(`@my-dog-calendar/api listening on port ${PORT}`)
})
