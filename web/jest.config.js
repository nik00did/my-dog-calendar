export default {
    testEnvironment: "jsdom",
    extensionsToTreatAsEsm: [".ts", ".tsx"],
    transform: {
        "^.+\\.tsx?$": [
            "ts-jest",
            {
                useESM: true,
                tsconfig: "tsconfig.app.json",
            },
        ],
    },
    moduleNameMapper: {
        "\\.(css)$": "<rootDir>/tests/styleMock.js",
        "^@src/config$": "<rootDir>/src/config/index.ts",
        "^@src/config/api$": "<rootDir>/src/config/api.ts",
        "^@src/domain$": "<rootDir>/src/domain/index.ts",
        "^@src/storage$": "<rootDir>/src/storage/index.ts",
        "^@src/shared/utils$": "<rootDir>/src/shared/utils/index.ts",
        "^@src/shared/ui/atoms/Avatar$":
            "<rootDir>/src/shared/ui/atoms/Avatar/index.ts",
        "^@src/shared/ui/atoms/Button$":
            "<rootDir>/src/shared/ui/atoms/Button/index.ts",
        "^@src/shared/ui/atoms/TextInput$":
            "<rootDir>/src/shared/ui/atoms/TextInput/index.ts",
        "^@src/shared/ui/atoms/TextArea$":
            "<rootDir>/src/shared/ui/atoms/TextArea/index.ts",
        "^@src/shared/ui/atoms/Select$":
            "<rootDir>/src/shared/ui/atoms/Select/index.ts",
        "^@src/shared/ui/molecules/AddressLink$":
            "<rootDir>/src/shared/ui/molecules/AddressLink/index.ts",
        "^@src/shared/ui/molecules/LinkCopyButton$":
            "<rootDir>/src/shared/ui/molecules/LinkCopyButton/index.ts",
        "^@src/shared/ui/molecules/Carousel$":
            "<rootDir>/src/shared/ui/molecules/Carousel/index.ts",
        "^@src/shared/ui/molecules/SegmentedControl$":
            "<rootDir>/src/shared/ui/molecules/SegmentedControl/index.ts",
        "^@src/shared/ui/organisms/MonthCalendar$":
            "<rootDir>/src/shared/ui/organisms/MonthCalendar/index.ts",
        "^@src/app/hooks/usePreferDesktopShell$":
            "<rootDir>/src/app/hooks/usePreferDesktopShell/index.ts",
        "^@src/app/auth/RequireAuth$":
            "<rootDir>/src/app/auth/RequireAuth.tsx",
        "^@src/auth/(.*)$": "<rootDir>/src/auth/$1.ts",
        "^@src/(.*)\\.tsx$": "<rootDir>/src/$1.tsx",
        "^@src/(.*)\\.ts$": "<rootDir>/src/$1.ts",
        "^@src/(.*)$": "<rootDir>/src/$1/index.ts",
        "^(\\.{1,2}/.*)\\.tsx?$": "$1",
    },
    testMatch: ["<rootDir>/tests/**/*.test.{ts,tsx}"],
    setupFiles: ["<rootDir>/jest.globals.js"],
    setupFilesAfterEnv: ["<rootDir>/tests/setup.ts"],
    collectCoverageFrom: [
        "src/**/*.{ts,tsx}",
        "!src/main.tsx",
        "!src/vite-env.d.ts",
        "!src/**/types.ts",
        "!src/auth/navigation.ts",
    ],
    coverageDirectory: "coverage",
    coverageProvider: "v8",
    coverageThreshold: {
        global: {
            branches: 100,
            functions: 100,
            lines: 100,
            statements: 100,
        },
    },
}
