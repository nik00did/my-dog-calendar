import { useState } from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import Button from "@src/shared/ui/atoms/Button"
import Select from "@src/shared/ui/atoms/Select"
import TextArea from "@src/shared/ui/atoms/TextArea"
import TextInput from "@src/shared/ui/atoms/TextInput"
import SegmentedControl from "@src/shared/ui/molecules/SegmentedControl"

describe("Button", () => {
    it("renders a primary action and an icon button", async () => {
        const user = userEvent.setup()
        const onSave = jest.fn()
        const onAdd = jest.fn()
        const onDelete = jest.fn()

        render(
            <>
                <Button onClick={onSave} className="save-btn">
                    Save
                </Button>
                <Button variant="ghost" onClick={onDelete}>
                    Delete
                </Button>
                <Button
                    variant="icon"
                    type="submit"
                    aria-label="Add event"
                    disabled
                    onClick={onAdd}
                >
                    +
                </Button>
            </>,
        )

        await user.click(screen.getByRole("button", { name: "Save" }))
        expect(onSave).toHaveBeenCalledTimes(1)
        expect(screen.getByRole("button", { name: "Save" })).toHaveClass(
            "save-btn",
        )

        await user.click(screen.getByRole("button", { name: "Delete" }))
        expect(onDelete).toHaveBeenCalledTimes(1)

        expect(screen.getByRole("button", { name: "Add event" })).toBeDisabled()
        await user.click(screen.getByRole("button", { name: "Add event" }))
        expect(onAdd).not.toHaveBeenCalled()
    })
})

describe("TextInput", () => {
    it("emits typed values for text and date types", async () => {
        const user = userEvent.setup()

        function Harness() {
            const [name, setName] = useState("")
            const [date, setDate] = useState("2026-05-06")

            return (
                <>
                    <TextInput
                        label="Location"
                        name="location"
                        placeholder="Park"
                        value={name}
                        onChange={setName}
                    />
                    <TextInput
                        label="Date"
                        type="date"
                        value={date}
                        onChange={setDate}
                    />
                    <p>{name}</p>
                </>
            )
        }

        render(<Harness />)

        await user.type(screen.getByLabelText("Location"), "Riverside")
        expect(screen.getByText("Riverside")).toBeInTheDocument()
        expect(screen.getByLabelText("Date")).toHaveValue("2026-05-06")
    })
})

describe("TextArea", () => {
    it("updates notes and accepts a custom row count", async () => {
        const user = userEvent.setup()

        function Harness() {
            const [notes, setNotes] = useState("")

            return (
                <TextArea
                    label="Notes"
                    name="notes"
                    rows={4}
                    placeholder="Optional"
                    value={notes}
                    onChange={setNotes}
                    className="notes-field"
                />
            )
        }

        render(<Harness />)

        const field = screen.getByLabelText("Notes")
        await user.type(field, "Sunny")
        expect(field).toHaveValue("Sunny")
        expect(field).toHaveAttribute("rows", "4")
    })
})

describe("Select", () => {
    it("chooses an option including an empty default", async () => {
        const user = userEvent.setup()

        function Harness() {
            const [friend, setFriend] = useState("")

            return (
                <Select
                    label="Friends"
                    name="friends"
                    value={friend}
                    onChange={setFriend}
                    options={[
                        { value: "", label: "None" },
                        { value: "bella", label: "Bella" },
                    ]}
                />
            )
        }

        render(<Harness />)

        const field = screen.getByLabelText("Friends")
        expect(field).toHaveValue("")
        await user.selectOptions(field, "bella")
        expect(field).toHaveValue("bella")
    })
})

describe("SegmentedControl", () => {
    it("selects a segment and marks the current value", async () => {
        const user = userEvent.setup()

        function Harness() {
            const [type, setType] = useState("walk")

            return (
                <SegmentedControl
                    label="Type"
                    value={type}
                    onChange={setType}
                    className="type-field"
                    options={[
                        { value: "walk", label: "Walk" },
                        { value: "training", label: "Training" },
                    ]}
                />
            )
        }

        render(<Harness />)

        expect(screen.getByRole("radio", { name: "Walk" })).toHaveAttribute(
            "aria-checked",
            "true",
        )

        await user.click(screen.getByRole("radio", { name: "Training" }))
        expect(screen.getByRole("radio", { name: "Training" })).toHaveAttribute(
            "aria-checked",
            "true",
        )
        expect(screen.getByRole("radio", { name: "Walk" })).toHaveAttribute(
            "aria-checked",
            "false",
        )
    })
})
