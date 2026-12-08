import type { IconName } from "@src/shared/ui/atoms/Icon"

/** Presentational nav entry — no app/config knowledge. */
export type NavEntry = {
    id: string
    path: string
    label: string
    icon: IconName
    end?: boolean
}

export type NavItemProps = {
    to: string
    label: string
    icon: IconName
    layout?: "tab" | "rail"
    end?: boolean
}
