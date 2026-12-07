import { fileURLToPath, URL } from "node:url"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

function pagesBase(): string {
    if (process.env.GITHUB_PAGES !== "true") {
        return "/"
    }

    const repo = process.env.GITHUB_REPOSITORY?.split("/")[1]

    return repo ? `/${repo}/` : "/"
}

export default defineConfig({
    base: pagesBase(),
    plugins: [react()],
    resolve: {
        alias: {
            "@src": fileURLToPath(new URL("./src", import.meta.url)),
        },
    },
})
