import { render, screen } from "@testing-library/react"
import ThemeProvider from "@src/app/providers/ThemeProvider"
import Spinner from "@src/shared/ui/atoms/Spinner"
import LoadingState from "@src/shared/ui/molecules/LoadingState"

describe("Spinner", () => {
    it("exposes a status role and default label", () => {
        render(
            <ThemeProvider>
                <Spinner />
            </ThemeProvider>,
        )

        expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument()
    })

    it("accepts a custom aria-label", () => {
        render(
            <ThemeProvider>
                <Spinner aria-label="Saving event" />
            </ThemeProvider>,
        )

        expect(
            screen.getByRole("status", { name: "Saving event" }),
        ).toBeInTheDocument()
    })
})

describe("LoadingState", () => {
    it("shows a spinner and optional label", () => {
        render(
            <ThemeProvider>
                <LoadingState label="Loading calendar…" />
            </ThemeProvider>,
        )

        expect(
            screen.getByRole("status", { name: "Loading calendar…" }),
        ).toBeInTheDocument()
        expect(screen.getByText("Loading calendar…")).toBeInTheDocument()
    })

    it("can omit the visible label while keeping the spinner status", () => {
        render(
            <ThemeProvider>
                <LoadingState label="" />
            </ThemeProvider>,
        )

        expect(screen.getByRole("status", { name: "" })).toBeInTheDocument()
        expect(screen.queryByText("Loading calendar…")).not.toBeInTheDocument()
    })
})