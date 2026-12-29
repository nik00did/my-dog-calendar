import { MINUTES_PER_DAY } from "@src/shared/utils/eventScheduleLayout.ts"

const SCROLL_OFFSET_PX = 100

export function scrollHourIntoTimeline(
    container: HTMLElement,
    hour: number,
) {
    scrollMinutesIntoTimeline(container, hour * 60)
}

export function scrollMinutesIntoTimeline(
    container: HTMLElement,
    minutesFromMidnight: number,
) {
    const track = container.querySelector<HTMLElement>("[data-schedule-track]")

    if (!track)
        return

    const clamped = Math.max(0, Math.min(minutesFromMidnight, MINUTES_PER_DAY))
    const top =
        (clamped / MINUTES_PER_DAY) * track.offsetHeight

    container.scrollTop = Math.max(0, top - SCROLL_OFFSET_PX)
}