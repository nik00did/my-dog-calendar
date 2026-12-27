export function scrollHourIntoTimeline(
    container: HTMLElement,
    hour: number,
) {
    const row = container.querySelector<HTMLElement>(`[data-hour="${hour}"]`)

    if (!row)
        return

    container.scrollTop = row.offsetTop - 100 // TODO fix scroll to current closest hour, 100 is hardcoded
}