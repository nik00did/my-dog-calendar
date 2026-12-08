import { Navigate, Route, Routes } from "react-router-dom"
import CalendarScreen from "@src/screens/calendar"
import DogsScreen from "@src/screens/dogs"
import HomeScreen from "@src/screens/home"
import NotesScreen from "@src/screens/notes"
import ShellSwitcher from "@src/shells/ShellSwitcher"

function AppRouter() {
    return (
        <Routes>
            <Route element={<ShellSwitcher />}>
                <Route index element={<HomeScreen />} />
                <Route path="calendar" element={<CalendarScreen />} />
                <Route path="dogs" element={<DogsScreen />} />
                <Route path="notes" element={<NotesScreen />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
        </Routes>
    )
}

export default AppRouter
