import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import ThemeProvider, { useTheme } from "@src/app/providers/ThemeProvider"
import type { ThemeId } from "@src/theme/theme.ts"

function ThemeProbe() {
    const { themeId, setThemeId } = useTheme()

    return (
        <div>
            <span>{themeId}</span>
            <button
                type="button"
                onClick={() => setThemeId("light-glass")}
            >
                set-valid
            </button>
            <button
                type="button"
                onClick={() => setThemeId("nope" as ThemeId)}
            >
                set-invalid
            </button>
        </div>
    )
}

describe("ThemeProvider", () => {
    it("applies the theme to the document element", () => {
        render(
            <ThemeProvider>
                <ThemeProbe />
            </ThemeProvider>,
        )

        expect(document.documentElement.dataset.theme).toBe("light-glass")
        expect(screen.getByText("light-glass")).toBeInTheDocument()
    })

    it("ignores unknown theme ids", async () => {
        const user = userEvent.setup()

        render(
            <ThemeProvider>
                <ThemeProbe />
            </ThemeProvider>,
        )

        await user.click(screen.getByRole("button", { name: "set-invalid" }))
        expect(document.documentElement.dataset.theme).toBe("light-glass")

        await user.click(screen.getByRole("button", { name: "set-valid" }))
        expect(document.documentElement.dataset.theme).toBe("light-glass")
    })

    it("throws when useTheme is used outside the provider", () => {
        expect(() => render(<ThemeProbe />)).toThrow(
            "useTheme must be used within ThemeProvider",
        )
    })
})
