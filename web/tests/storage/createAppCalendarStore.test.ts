import { jest } from "@jest/globals"
import config from "@src/config"
import { isSyncingCalendarStore } from "@src/storage"
import { createAppCalendarStore } from "@src/storage/createAppCalendarStore.ts"

describe("createAppCalendarStore", () => {
    it("wraps local storage with sync when an API URL is configured", async () => {
        const onDataChange = jest.fn()
        const urlSpy = jest
            .spyOn(config.api, "url", "get")
            .mockReturnValue("http://api.test")

        const store = createAppCalendarStore({ onDataChange })

        expect(isSyncingCalendarStore(store)).toBe(true)

        urlSpy.mockRestore()
    })
})