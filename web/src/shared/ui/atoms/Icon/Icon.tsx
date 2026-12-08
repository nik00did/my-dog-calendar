import styles from "./Icon.module.css"

export type IconName = "home" | "calendar" | "dogs" | "notes"

type IconProps = {
    name: IconName
    title?: string
    className?: string
}

const PATHS: Record<IconName, string> = {
    home: "M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z",
    calendar:
        "M7 3v2m10-2v2M4.5 9h15M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z",
    dogs: "M5 14c0-3 2-6 7-6s7 3 7 6v3H5v-3Zm3.5-7.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm7 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
    notes: "M7 4h8l4 4v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm8 0v4h4M8 12h8M8 16h6",
}

function Icon({ name, title, className }: IconProps) {
    const classes = [styles.icon, className].filter(Boolean).join(" ")

    return (
        <svg
            className={classes}
            viewBox="0 0 24 24"
            aria-hidden={title ? undefined : true}
            role={title ? "img" : undefined}
        >
            {title ? <title>{title}</title> : null}
            <path
                d={PATHS[name]}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinejoin="round"
                strokeLinecap="round"
            />
        </svg>
    )
}

export default Icon
