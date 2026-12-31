import { BrowserRouter } from "react-router-dom"
import CalendarStoreProvider from "@src/app/providers/CalendarStoreProvider"
import ThemeProvider from "@src/app/providers/ThemeProvider"
import AppRouter from "@src/app/router"
import { routerBasename } from "@src/routing"

function App() {

    return (
        <ThemeProvider>
            <CalendarStoreProvider>
                <BrowserRouter basename={routerBasename()}>
                    <AppRouter />
                </BrowserRouter>
            </CalendarStoreProvider>
        </ThemeProvider>
    )
}

export default App
