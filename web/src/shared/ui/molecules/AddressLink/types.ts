import type { TextSize } from "@src/shared/ui/atoms/Text"

export type AddressLinkProps = {
    label: string
    href?: string
    className?: string
    as?: "span" | "p"
    size?: TextSize
}