import "@testing-library/jest-dom/jest-globals"

const originalError = console.error.bind(console)

console.error = (...args: unknown[]) => {
    const message = args
        .map((arg) => (typeof arg === "string" ? arg : ""))
        .join(" ")

    if (message.includes("not wrapped in act"))
        throw new Error(message)

    originalError(...args)
}
