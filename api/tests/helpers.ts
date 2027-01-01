import request from "supertest"
import type { Express } from "express"
import { createApp, type AppDeps } from "../src/app.js"
import { createTestAuthConfig } from "../src/auth/config.js"
import { createMemorySnapshotStore } from "../src/snapshotStore.js"
import type { CalendarSnapshot } from "../src/snapshot.js"

export function createTestApp(overrides: Partial<AppDeps> = {}) {
    return createApp({
        store: createMemorySnapshotStore(),
        isDbConnected: (): boolean => false,
        auth: createTestAuthConfig(),
        ...overrides,
    })
}

export function createAuthEnabledTestApp(overrides: Partial<AppDeps> = {}) {
    return createTestApp({
        auth: createTestAuthConfig({
            disabled: false,
            username: "julnik",
            passwordPlain: "test-password",
        }),
        ...overrides,
    })
}

export async function loginForToken(
    app: Express,
    username = "julnik",
    password = "test-password",
): Promise<string> {
    const response = await request(app)
        .post("/auth/login")
        .send({ username, password })

    if (response.status !== 200 || typeof response.body.token !== "string") 
        throw new Error(`login failed: ${response.status} ${JSON.stringify(response.body)}`)
    

    return response.body.token as string
}

export function sampleSnapshot(): CalendarSnapshot {
    return {
        version: 1,
        myDogs: [
            {
                id: "dog-1",
                name: "Nala",
                notes: "Loves mud",
            },
        ],
        dogFriends: [
            {
                id: "friend-1",
                name: "Mochi",
                traits: ["Friendly"],
                ratings: { sociability: 4 },
            },
        ],
        locations: [
            {
                id: "loc-1",
                name: "Park",
                link: "https://maps.example/park",
            },
        ],
        events: [
            {
                id: "event-1",
                type: "walk",
                dateTime: "2026-12-09T10:00:00.000Z",
                location: "Park",
                locationId: "loc-1",
                myDogIds: ["dog-1"],
                dogFriendIds: ["friend-1"],
                status: "done",
                notes: "Muddy but fun",
                takeaways: "Shorter loop next time",
                mood: "great",
                createdAt: "2026-12-09T09:00:00.000Z",
                updatedAt: "2026-12-09T11:00:00.000Z",
            },
        ],
    }
}