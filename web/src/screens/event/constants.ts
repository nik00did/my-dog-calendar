import type { CalendarEventType } from "@src/domain"
import type { SelectOption } from "@src/shared/ui/atoms/Select"
import type { SegmentedControlOption } from "@src/shared/ui/molecules/SegmentedControl"

export const DEFAULT_EVENT_TIME = "10:00"
export const DEFAULT_EVENT_DURATION = "01:00"
export const DEFAULT_EVENT_TRAVEL = "00:00"

export const EVENT_TYPE_OPTIONS: readonly SegmentedControlOption[] = [
    { value: "walk" satisfies CalendarEventType, label: "Walk" },
    { value: "training" satisfies CalendarEventType, label: "Training" },
]

export const NONE_SELECT_OPTION: SelectOption = {
    value: "",
    label: "None",
}

export const MOCK_FRIEND_OPTIONS: readonly SelectOption[] = [
    NONE_SELECT_OPTION,
    { value: "bella", label: "Bella" },
    { value: "rex", label: "Rex" },
    { value: "nala", label: "Nala" },
]
