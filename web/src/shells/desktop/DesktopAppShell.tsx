import { Outlet } from "react-router-dom"
import DesktopSidebar from "@src/shared/ui/organisms/DesktopSidebar"
import { getPrimaryNavItems } from "@src/shells/navItems.ts"
import styles from "./DesktopAppShell.module.css"

function DesktopAppShell() {
    return (
        <div className={styles.shell}>
            <DesktopSidebar
                items={getPrimaryNavItems()}
                title="My Dog Calendar"
                subtitle="Walks & pack"
            />
            <main className={styles.main}>
                <Outlet />
            </main>
        </div>
    )
}

export default DesktopAppShell
