import { render, screen } from "@testing-library/react"
import Avatar from "@src/shared/ui/atoms/Avatar"

describe("Avatar", () => {
    it("renders a colored placeholder when there is no photo", () => {
        render(
            <Avatar
                alt="Bella"
                fallbackColor="#5B8DEF"
                className="pack-avatar"
            />,
        )

        const avatar = screen.getByRole("img", { name: "Bella" })

        expect(avatar.tagName).toBe("SPAN")
        expect(avatar).toHaveClass("pack-avatar")
        expect(avatar).toHaveStyle({ backgroundColor: "#5B8DEF" })
        expect(avatar.querySelector("img")).not.toBeInTheDocument()
    })

    it("renders the photo when src is provided", () => {
        render(
            <Avatar alt="Rex" src="/rex.jpg" size="sm" />,
        )

        const photo = screen.getByRole("img", { name: "Rex" })

        expect(photo.tagName).toBe("IMG")
        expect(photo).toHaveAttribute("src", "/rex.jpg")
    })
})
