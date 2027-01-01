import { fileURLToPath, URL } from "node:url"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { VitePWA } from "vite-plugin-pwa"

function pagesBase(): string {
    if (process.env.GITHUB_PAGES !== "true") {
        return "/"
    }

    const repo = process.env.GITHUB_REPOSITORY?.split("/")[1]

    return repo ? `/${repo}/` : "/"
}

export default defineConfig({
    base: pagesBase(),
    plugins: [
        react(),
        VitePWA({
            registerType: "autoUpdate",
            includeAssets: ["apple-touch-icon.png", "favicon.png"],
            manifest: {
                name: "My Dog Calendar",
                short_name: "Dog Calendar",
                description: "Personal dog-walk calendar",
                theme_color: "#007aff",
                background_color: "#eef1f6",
                display: "standalone",
                start_url: "./",
                scope: "./",
                icons: [
                    {
                        src: "pwa-192x192.png",
                        sizes: "192x192",
                        type: "image/png",
                        purpose: "any",
                    },
                    {
                        src: "pwa-512x512.png",
                        sizes: "512x512",
                        type: "image/png",
                        purpose: "any",
                    },
                    {
                        src: "pwa-512x512-maskable.png",
                        sizes: "512x512",
                        type: "image/png",
                        purpose: "maskable",
                    },
                ],
            },
            workbox: {
                globPatterns: ["**/*.{js,css,html,ico,png,svg,webmanifest}"],
            },
        }),
    ],
    resolve: {
        alias: {
            "@src": fileURLToPath(new URL("./src", import.meta.url)),
        },
    },
})
