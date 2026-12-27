import type { IconName } from "./types.ts"

export const ICON_PATHS: Record<IconName, string> = {
    home: "M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z",
    calendar:
        "M7 3v2m10-2v2M4.5 9h15M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z",
    dogs: "M5 14c0-3 2-6 7-6s7 3 7 6v3H5v-3Zm3.5-7.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm7 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
    notes: "M7 4h8l4 4v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm8 0v4h4M8 12h8M8 16h6",
    chevronLeft: "M15 6 9 12l6 6",
    chevronRight: "M9 6l6 6-6 6",
    location:
        "M12 21s6.5-6.4 6.5-11.2A6.5 6.5 0 0 0 5.5 9.8C5.5 14.6 12 21 12 21Zm0-8.7a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6Z",
    walk: "M14 5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 22l2-7 3 2v5M7.5 11l3.5 2 5-2 2 6",
    plus: "M12 5v14M5 12h14",
    list: "M5 7h14M5 12h14M5 17h14",
}
