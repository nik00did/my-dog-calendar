import { render, screen } from "@testing-library/react"
import Carousel from "@src/shared/ui/molecules/Carousel"

describe("Carousel", () => {
    it("wraps each child as a slide and skips empty nodes", () => {
        render(
            <Carousel aria-label="Dog friends" className="friends-row">
                {null}
                <span>Bella</span>
                {false}
                <span>Rex</span>
            </Carousel>,
        )

        const region = screen.getByRole("region", { name: "Dog friends" })

        expect(region).toHaveClass("friends-row")
        expect(region.querySelectorAll(".slide")).toHaveLength(2)
        expect(screen.getByText("Bella")).toBeInTheDocument()
        expect(screen.getByText("Rex")).toBeInTheDocument()
    })

    it("renders an empty track when there are no slides", () => {
        render(<Carousel aria-label="Empty pack" />)

        expect(
            screen.getByRole("region", { name: "Empty pack" }).querySelectorAll(".slide"),
        ).toHaveLength(0)
    })
})
