import type { StorageLike } from "@src/storage"

export function createMemoryStorage(
    initial: Record<string, string> = {},
): StorageLike {
    const data = { ...initial }

    return {
        getItem(key: string) {
            return Object.prototype.hasOwnProperty.call(data, key)
                ? data[key]
                : null
        },
        setItem(key: string, value: string) {
            data[key] = value
        },
        removeItem(key: string) {
            delete data[key]
        },
    }
}
