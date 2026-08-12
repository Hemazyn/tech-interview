const nextJest = require("next/jest")

const createJestConfig = nextJest({
  // Path to the Next.js app to load next.config.js and .env files
  dir: "./",
})

const customJestConfig = {
  testEnvironment: "jsdom",
  // userEvent + CustomSelect interactions are slow under parallel CPU contention;
  // a higher per-test timeout keeps the suite green without masking real failures.
  testTimeout: 20000,
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  testPathIgnorePatterns: ["<rootDir>/node_modules/", "<rootDir>/.next/", "<rootDir>/.github/"],
  collectCoverageFrom: [
    "src/components/**/*.{js,jsx}",
    "src/lib/**/*.{js,jsx}",
    "src/utils/**/*.{js,jsx}",
    "src/hooks/**/*.{js,jsx}",
    "!src/components/index.js",
  ],
}

module.exports = createJestConfig(customJestConfig)
