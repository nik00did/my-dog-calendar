import { Navigate, Route, Routes } from "react-router-dom"
import RequireAuth from "@src/app/auth/RequireAuth"
import CalendarScreen from "@src/screens/calendar"
import DogsScreen from "@src/screens/dogs"
import DayPreviewScreen from "@src/screens/dayPreview"
import EventFormScreen from "@src/screens/event"
import HomeScreen from "@src/screens/home"
import LoginScreen from "@src/screens/login"
import NotesScreen from "@src/screens/notes"
import ShellSwitcher from "@src/shells/ShellSwitcher"

function AppRouter() {
    return (
        <Routes>
            <Route path="login" element={<LoginScreen />} />
            <Route element={<RequireAuth />}>
                <Route element={<ShellSwitcher />}>
                    <Route index element={<HomeScreen />} />
                    <Route path="calendar" element={<CalendarScreen />} />
                    <Route
                        path="calendar/day/:date"
                        element={<DayPreviewScreen />}
                    />
                    <Route path="calendar/new" element={<EventFormScreen />} />
                    <Route
                        path="calendar/:eventId/edit"
                        element={<EventFormScreen />}
                    />
                    <Route path="dogs" element={<DogsScreen />} />
                    <Route path="notes" element={<NotesScreen />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
            </Route>
        </Routes>
    )
}

export default AppRouter
