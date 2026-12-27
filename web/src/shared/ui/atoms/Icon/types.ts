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
    | "list"

export type IconProps = {
    name: IconName
    title?: string
    className?: string
}
