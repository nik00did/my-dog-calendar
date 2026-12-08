import { usePreferDesktopShell } from "@src/app/hooks/usePreferDesktopShell.ts"
import DesktopAppShell from "@src/shells/desktop"
import MobileTabShell from "@src/shells/mobile"

function ShellSwitcher() {
    const preferDesktop = usePreferDesktopShell()

    if (preferDesktop)
        return <DesktopAppShell />

    return <MobileTabShell />
}

export default ShellSwitcher
