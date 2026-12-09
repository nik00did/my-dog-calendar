export type IconName =
    | "home"
    | "calendar"
    | "dogs"
    | "notes"
    | "chevronLeft"
    | "chevronRight"

export type IconProps = {
    name: IconName
    title?: string
    className?: string
}
