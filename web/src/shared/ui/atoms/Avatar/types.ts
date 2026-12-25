export type AvatarSize = "sm" | "md"

export type AvatarProps = {
    src?: string
    alt: string
    fallbackColor?: string
    size?: AvatarSize
    className?: string
}
