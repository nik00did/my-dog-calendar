export default new Proxy(
    {},
    {
        get(_target, key) {
            if (key === "__esModule")
                return false

            return String(key)
        },
    },
)
