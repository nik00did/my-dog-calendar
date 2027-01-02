import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import LinkCopyButton from "@src/shared/ui/molecules/LinkCopyButton"

const HREF = "https://maps.example/riverside"

function mockClipboard(writeText: jest.Mock) {
    Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText },
    })
}

describe("LinkCopyButton", () => {
    afterEach(() => {
        jest.useRealTimers()
    })

    it("copies the href and announces success", async () => {
        jest.useFakeTimers()
        const user = userEvent.setup({
            advanceTimers: jest.advanceTimersByTime,
        })
        const writeText = jest.fn().mockResolvedValue(undefined)
        mockClipboard(writeText)

        render(<LinkCopyButton className="copy-link" href={HREF} />)

        await user.click(screen.getByRole("button", { name: "Copy link" }))

        expect(writeText).toHaveBeenCalledWith(HREF)
        expect(await screen.findByText("Link copied")).toBeInTheDocument()

        act(() => {
            jest.advanceTimersByTime(2000)
        })

        expect(screen.queryByText("Link copied")).not.toBeInTheDocument()
    })

    it("uses a custom accessible name", async () => {
        const user = userEvent.setup()
        mockClipboard(jest.fn().mockResolvedValue(undefined))

        render(
            <LinkCopyButton href={HREF} aria-label="Copy invite link" />,
        )

        await user.click(
            screen.getByRole("button", { name: "Copy invite link" }),
        )

        expect(screen.queryByRole("button", { name: "Copy link" })).not.toBeInTheDocument()
        expect(await screen.findByText("Link copied")).toBeInTheDocument()
    })

    it("stays quiet when the clipboard write fails", async () => {
        const user = userEvent.setup()
        const writeText = jest.fn().mockRejectedValue(new Error("denied"))
        mockClipboard(writeText)

        render(<LinkCopyButton href={HREF} />)

        await user.click(screen.getByRole("button", { name: "Copy link" }))

        expect(writeText).toHaveBeenCalledWith(HREF)
        expect(screen.queryByText("Link copied")).not.toBeInTheDocument()
    })

    it("clears a pending copied status on unmount", async () => {
        jest.useFakeTimers()
        const user = userEvent.setup({
            advanceTimers: jest.advanceTimersByTime,
        })
        mockClipboard(jest.fn().mockResolvedValue(undefined))

        const { unmount } = render(<LinkCopyButton href={HREF} />)

        await user.click(screen.getByRole("button", { name: "Copy link" }))
        expect(await screen.findByText("Link copied")).toBeInTheDocument()

        unmount()

        act(() => {
            jest.advanceTimersByTime(2000)
        })
    })
})
