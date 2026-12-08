import { Outlet } from "react-router-dom"
import BottomTabBar from "@src/shared/ui/organisms/BottomTabBar"
import { getPrimaryNavItems } from "@src/shells/navItems.ts"
import styles from "./MobileTabShell.module.css"

function MobileTabShell() {
    return (
        <div className={styles.shell}>
            <main className={styles.main}>
                <Outlet />
            </main>
            <BottomTabBar items={getPrimaryNavItems()} />
        </div>
    )
}

export default MobileTabShell
