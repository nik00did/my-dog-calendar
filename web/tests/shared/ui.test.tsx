import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import * as atoms from "@src/shared/ui/atoms/index.ts"
import * as molecules from "@src/shared/ui/molecules/index.ts"
import * as organisms from "@src/shared/ui/organisms/index.ts"
import * as templates from "@src/shared/ui/templates/index.ts"
import Avatar from "@src/shared/ui/atoms/Avatar"
import Button from "@src/shared/ui/atoms/Button"
import Icon from "@src/shared/ui/atoms/Icon"
import Select from "@src/shared/ui/atoms/Select"
import Text from "@src/shared/ui/atoms/Text"
import TextArea from "@src/shared/ui/atoms/TextArea"
import Link from "@src/shared/ui/atoms/Link"
import TextInput from "@src/shared/ui/atoms/TextInput"
import Carousel from "@src/shared/ui/molecules/Carousel"
import LinkCopyButton from "@src/shared/ui/molecules/LinkCopyButton"
import NavItem, { type NavEntry } from "@src/shared/ui/molecules/NavItem"
import SegmentedControl from "@src/shared/ui/molecules/SegmentedControl"
import BottomTabBar from "@src/shared/ui/organisms/BottomTabBar"
import DesktopSidebar from "@src/shared/ui/organisms/DesktopSidebar"
import MonthCalendar from "@src/shared/ui/organisms/MonthCalendar"
import ScreenPlaceholder from "@src/shared/ui/templates/ScreenPlaceholder"

const sampleItems: readonly NavEntry[] = [
    { id: "home", label: "Home", path: "/", icon: "home", end: true },
    { id: "notes", label: "Notes", path: "/notes", icon: "notes" },
]

describe("shared ui", () => {
    it("re-exports atomic layers", () => {
        expect(atoms.Link).toBe(Link)
        expect(atoms.Text).toBe(Text)
        expect(atoms.Icon).toBe(Icon)
        expect(atoms.Avatar).toBe(Avatar)
        expect(atoms.Button).toBe(Button)
        expect(atoms.TextInput).toBe(TextInput)
        expect(atoms.TextArea).toBe(TextArea)
        expect(atoms.Select).toBe(Select)
        expect(molecules.NavItem).toBe(NavItem)
        expect(molecules.Carousel).toBe(Carousel)
        expect(molecules.LinkCopyButton).toBe(LinkCopyButton)
        expect(molecules.SegmentedControl).toBe(SegmentedControl)
        expect(organisms.BottomTabBar).toBe(BottomTabBar)
        expect(organisms.DesktopSidebar).toBe(DesktopSidebar)
        expect(organisms.MonthCalendar).toBe(MonthCalendar)
        expect(templates.ScreenPlaceholder).toBe(ScreenPlaceholder)
    })

    it("renders internal links without target when external is false", () => {
        render(
            <Link href="/calendar" external={false}>
                Calendar
            </Link>,
        )

        const link = screen.getByRole("link", { name: "Calendar" })

        expect(link).toHaveAttribute("href", "/calendar")
        expect(link).not.toHaveAttribute("target")
        expect(link).not.toHaveAttribute("rel")
    })

    it("renders text and titled icons", () => {
        render(
            <>
                <Text tone="muted" size="sm" weight="medium">
                    Hello
                </Text>
                <Icon name="home" title="Home icon" />
            </>,
        )

        expect(screen.getByText("Hello")).toBeInTheDocument()
        expect(screen.getByTitle("Home icon")).toBeInTheDocument()
    })

    it("renders navigation chrome from props only", () => {
        render(
            <MemoryRouter>
                <BottomTabBar items={sampleItems} />
                <DesktopSidebar
                    items={sampleItems}
                    title="My Dog Calendar"
                    subtitle="Walks & pack"
                />
                <NavItem to="/notes" label="Notes" icon="notes" layout="rail" />
            </MemoryRouter>,
        )

        expect(screen.getAllByRole("link", { name: /notes/i }).length).toBeGreaterThan(0)
        expect(screen.getByText("My Dog Calendar")).toBeInTheDocument()
    })

    it("omits sidebar subtitle when not provided", () => {
        render(
            <MemoryRouter>
                <DesktopSidebar items={sampleItems} title="Pack" />
            </MemoryRouter>,
        )

        expect(screen.getByText("Pack")).toBeInTheDocument()
        expect(screen.queryByText("Walks & pack")).not.toBeInTheDocument()
    })

    it("renders a screen placeholder panel", () => {
        render(
            <ScreenPlaceholder title="Home" description="Placeholder copy" />,
        )

        expect(
            screen.getByRole("heading", { name: "Home" }),
        ).toBeInTheDocument()
        expect(screen.getByText("Placeholder copy")).toBeInTheDocument()
    })
})
