import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import AddressLink from "@src/shared/ui/molecules/AddressLink"

const HREF = "https://maps.example/riverside"

function mockClipboard(writeText: jest.Mock) {
    Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText },
    })
}

describe("AddressLink", () => {
    it("renders the label without a copy button when href is missing", () => {
        render(<AddressLink label="Riverside Park" />)

        expect(screen.getByText("Riverside Park")).toBeInTheDocument()
        expect(screen.queryByRole("link")).not.toBeInTheDocument()
        expect(
            screen.queryByRole("button", { name: "Copy link" }),
        ).not.toBeInTheDocument()
    })

    it("omits the copy button for a blank href", () => {
        render(<AddressLink as="p" label="Riverside Park" href="   " />)

        expect(screen.queryByRole("link")).not.toBeInTheDocument()
        expect(
            screen.queryByRole("button", { name: "Copy link" }),
        ).not.toBeInTheDocument()
    })

    it("copies the resolved href from the location link", async () => {
        const user = userEvent.setup()
        const writeText = jest.fn().mockResolvedValue(undefined)
        mockClipboard(writeText)

        render(
            <AddressLink
                className="place"
                label="Riverside Park"
                href={HREF}
            />,
        )

        expect(screen.getByRole("link", { name: "Riverside Park" })).toHaveAttribute(
            "href",
            HREF,
        )

        await user.click(screen.getByRole("button", { name: "Copy link" }))

        expect(writeText).toHaveBeenCalledWith(HREF)
    })

    it("keeps the copy control when rendered as a paragraph", () => {
        render(
            <AddressLink as="p" size="sm" label="Park" href={HREF} />,
        )

        expect(screen.getByRole("link", { name: "Park" })).toBeInTheDocument()
        expect(
            screen.getByRole("button", { name: "Copy link" }),
        ).toBeInTheDocument()
    })
})
