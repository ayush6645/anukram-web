import { defineConfig, devices } from "@playwright/test";

const PORT = 3500;

/** The browser tests use the finished build, so that they see what a visitor sees. */
export default defineConfig({
  testDir: "__tests__/browser",
  outputDir: ".playwright",
  fullyParallel: true,
  workers: 2,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: { baseURL: `http://localhost:${PORT}`, trace: "on-first-retry" },
  projects: [{ name: "chrome", use: { ...devices["Desktop Chrome"], channel: "chrome" } }],
  webServer: { command: `npm run build && npx vite preview --port ${PORT}`, port: PORT }
});
