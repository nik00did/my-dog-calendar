import type { ReactNode } from "react"
import CalendarStoreProvider from "@src/app/providers/CalendarStoreProvider"
import ThemeProvider from "@src/app/providers/ThemeProvider"
import type { CalendarStore } from "@src/storage"

type AppProvidersProps = {
    children: ReactNode
    store?: CalendarStore
}

export function AppProviders({ children, store }: AppProvidersProps) {
    return (
        <ThemeProvider>
            <CalendarStoreProvider store={store}>
                {children}
            </CalendarStoreProvider>
        </ThemeProvider>
    )
}