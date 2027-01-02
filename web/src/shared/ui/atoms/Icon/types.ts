export type IconName =
    | "home"
    | "calendar"
    | "dogs"
    | "notes"
    | "chevronLeft"
    | "chevronRight"
    | "location"
    | "walk"
    | "plus"
    | "minus"
    | "list"
    | "eye"
    | "eyeOff"
    | "copy"
    | "check"

export type IconProps = {
    name: IconName
    title?: string
    className?: string
}
