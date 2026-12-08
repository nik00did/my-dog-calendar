type MediaListener = () => void

export function mockMatchMedia(initialMatches: boolean) {
    let matches = initialMatches
    const listeners = new Set<MediaListener>()

    Object.defineProperty(window, "matchMedia", {
        writable: true,
        configurable: true,
        value: jest.fn((query: string) => {
            const media = {
                get matches() {
                    return matches
                },
                media: query,
                addEventListener: (_event: string, listener: MediaListener) => {
                    listeners.add(listener)
                },
                removeEventListener: (
                    _event: string,
                    listener: MediaListener,
                ) => {
                    listeners.delete(listener)
                },
            }

            return media
        }),
    })

    return {
        setMatches(next: boolean) {
            matches = next
            listeners.forEach((listener) => listener())
        },
    }
}
