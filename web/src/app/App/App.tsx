import { BrowserRouter } from "react-router-dom"
import ThemeProvider from "@src/app/providers/ThemeProvider"
import AppRouter from "@src/app/router"

function App() {

    return (
        <ThemeProvider>
            <BrowserRouter>
                <AppRouter />
            </BrowserRouter>
        </ThemeProvider>
    )
}

export default App
