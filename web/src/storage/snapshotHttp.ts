import { apiFetch } from "@src/auth"
import type { CalendarSnapshot } from "@src/domain"
import { asCalendarSnapshot } from "@src/domain"

export type SnapshotHttpResult<T> =
    | { ok: true; snapshot: T }
    | { ok: false; status: number }

type RemoteSnapshotResult = SnapshotHttpResult<CalendarSnapshot>

export async function fetchRemoteSnapshot(): Promise<RemoteSnapshotResult> {
    let response: Response

    try {
        response = await apiFetch("/snapshot")
    } catch {
        return { ok: false, status: 0 }
    }

    if (!response.ok)
        return { ok: false, status: response.status }

    let body: unknown

    try {
        body = await response.json()
    } catch {
        return { ok: false, status: response.status }
    }

    const snapshot = asCalendarSnapshot(body)

    if (!snapshot)
        return { ok: false, status: response.status }

    return { ok: true, snapshot }
}

export async function putRemoteSnapshot(
    snapshot: CalendarSnapshot,
): Promise<{ ok: true } | { ok: false; status: number }> {
    let response: Response

    try {
        response = await apiFetch("/snapshot", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(snapshot),
        })
    } catch {
        return { ok: false, status: 0 }
    }

    if (!response.ok)
        return { ok: false, status: response.status }

    return { ok: true }
}