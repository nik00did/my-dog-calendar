export type DayPreviewViewMode = "schedule" | "list"

export type DayPreviewHeaderProps = {
    title: string
    view: DayPreviewViewMode
    showAdd: boolean
    className?: string
    onBack: () => void
    onToggleView: () => void
    onAdd?: () => void
}