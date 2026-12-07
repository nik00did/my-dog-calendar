import { render, screen } from "@testing-library/react"
import { App } from "@src/App.tsx"

describe("App", () => {
    it("renders the product title", () => {
        render(<App />)

        expect(
            screen.getByRole("heading", { name: "My Dog Calendar" }),
        ).toBeInTheDocument()
    })
})
