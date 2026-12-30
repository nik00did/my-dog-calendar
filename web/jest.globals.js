import { TextDecoder, TextEncoder } from "node:util"
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    jest,
} from "@jest/globals"

Object.assign(globalThis, {
    TextEncoder,
    TextDecoder,
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    jest,
})

if (typeof globalThis.fetch !== "function") 
    globalThis.fetch = jest.fn()

