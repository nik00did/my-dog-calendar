import { useId, useState, type FormEvent } from "react"
import { Navigate, useNavigate, useSearchParams } from "react-router-dom"
import { useCalendarStore } from "@src/app/providers/CalendarStoreProvider"
import {
    ensureValidSession,
    isAuthRequired,
    loginWithPassword,
} from "@src/auth"
import { isSyncingCalendarStore } from "@src/storage"
import Button from "@src/shared/ui/atoms/Button"
import Icon from "@src/shared/ui/atoms/Icon"
import Text from "@src/shared/ui/atoms/Text"
import TextInput from "@src/shared/ui/atoms/TextInput"
import styles from "./LoginScreen.module.css"

function safeRedirectTarget(raw: string | null): string {
    if (!raw || !raw.startsWith("/") || raw.startsWith("//"))
        return "/"

    return raw
}

function LoginScreen() {
    const calendarStore = useCalendarStore()
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const passwordId = useId()
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [passwordVisible, setPasswordVisible] = useState(false)
    const [error, setError] = useState<string | undefined>()
    const [submitting, setSubmitting] = useState(false)

    if (!isAuthRequired())
        return <Navigate to="/" replace />

    if (ensureValidSession()) {
        return (
            <Navigate
                to={safeRedirectTarget(searchParams.get("from"))}
                replace
            />
        )
    }

    async function handleSubmit(event: FormEvent) {
        event.preventDefault()
        setError(undefined)
        setSubmitting(true)

        const result = await loginWithPassword(username, password)

        setSubmitting(false)

        if (!result.ok) {
            setError(result.error)

            return
        }

        if (isSyncingCalendarStore(calendarStore))
            await calendarStore.hydrate()

        navigate(safeRedirectTarget(searchParams.get("from")), {
            replace: true,
        })
    }

    return (
        <div className={styles.page}>
            <div className={styles.card}>
                <Text as="h1" size="xl" weight="semibold" className={styles.title}>
                    Sign in
                </Text>
                <Text as="p" size="sm" tone="muted" className={styles.lead}>
                    Enter your credentials to open your dog calendar.
                </Text>
                <form className={styles.form} onSubmit={handleSubmit}>
                    <TextInput
                        label="Username"
                        name="username"
                        value={username}
                        onChange={setUsername}
                        autoComplete="username"
                    />
                    <div className={styles.passwordField}>
                        <label htmlFor={passwordId}>
                            <Text as="span" size="sm" weight="medium">
                                Password
                            </Text>
                        </label>
                        <div className={styles.passwordRow}>
                            <input
                                id={passwordId}
                                className={styles.passwordInput}
                                name="password"
                                type={passwordVisible ? "text" : "password"}
                                value={password}
                                autoComplete="current-password"
                                onChange={(event) =>
                                    setPassword(event.target.value)
                                }
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                className={styles.passwordToggle}
                                aria-label={
                                    passwordVisible
                                        ? "Hide password"
                                        : "Show password"
                                }
                                aria-pressed={passwordVisible}
                                onClick={() =>
                                    setPasswordVisible((visible) => !visible)
                                }
                            >
                                <Icon
                                    name={
                                        passwordVisible ? "eyeOff" : "eye"
                                    }
                                />
                            </Button>
                        </div>
                    </div>
                    {error ? (
                        <Text
                            as="p"
                            size="sm"
                            className={styles.error}
                            role="alert"
                        >
                            {error}
                        </Text>
                    ) : null}
                    <Button
                        type="submit"
                        disabled={submitting}
                        className={styles.submit}
                    >
                        Sign in
                    </Button>
                </form>
            </div>
        </div>
    )
}

export default LoginScreen