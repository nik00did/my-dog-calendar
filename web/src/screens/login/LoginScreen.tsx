import { useState, type FormEvent } from "react"
import { Navigate, useNavigate, useSearchParams } from "react-router-dom"
import {
    ensureValidSession,
    isAuthRequired,
    loginWithPassword,
} from "@src/auth"
import Button from "@src/shared/ui/atoms/Button"
import Text from "@src/shared/ui/atoms/Text"
import TextInput from "@src/shared/ui/atoms/TextInput"
import styles from "./LoginScreen.module.css"

function safeRedirectTarget(raw: string | null): string {
    if (!raw || !raw.startsWith("/") || raw.startsWith("//"))
        return "/"

    return raw
}

function LoginScreen() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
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
                    <TextInput
                        label="Password"
                        name="password"
                        type="password"
                        value={password}
                        onChange={setPassword}
                        autoComplete="current-password"
                    />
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
                    <Button type="submit" disabled={submitting} className={styles.submit}>
                        Sign in
                    </Button>
                </form>
            </div>
        </div>
    )
}

export default LoginScreen