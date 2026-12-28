import type { ReactNode } from "react"

export type LinkTone = "muted"

export type LinkProps = {
    href: string
    children: ReactNode
    className?: string
    tone?: LinkTone
    external?: boolean
}