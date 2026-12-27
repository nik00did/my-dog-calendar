import { localDateKey } from "@src/shared/utils"

const ISO_DATE_KEY = /^\d{4}-\d{2}-\d{2}$/

export function isIsoDateKey(value: string): boolean {
    return ISO_DATE_KEY.test(value)
}

export function resolveEventDate(
    dateParam: string | null,
    today: Date,
): string {
    if (dateParam && isIsoDateKey(dateParam))
        return dateParam

    return localDateKey(today)
}
