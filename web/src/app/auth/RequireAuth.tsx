import { Navigate, Outlet, useLocation } from "react-router-dom"
import {
    ensureValidSession,
    isAuthRequired,
    loginRedirectPath,
} from "@src/auth"

function RequireAuth() {
    const location = useLocation()

    if (!isAuthRequired())
        return <Outlet />

    if (!ensureValidSession()) {
        return (
            <Navigate
                to={loginRedirectPath(
                    `${location.pathname}${location.search}`,
                )}
                replace
            />
        )
    }

    return <Outlet />
}

export default RequireAuth