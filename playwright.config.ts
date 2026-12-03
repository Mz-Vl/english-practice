import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PORT) || 4173;
const isCI = !!process.env.CI;

export default defineConfig({
    testDir: './tests',
    fullyParallel: true,
    forbidOnly: isCI,
    retries: isCI ? 1 : 0,
    reporter: isCI
        ? [['github'], ['html', { open: 'never' }]]
        : [['list'], ['html', { open: 'never' }]],

    use: {
        baseURL: `http://localhost:${PORT}`,
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure'
    },

    projects: [
        // Topic content validation (no browser): schema, unique IDs, valid answers.
        { name: 'content', testDir: './tests/content' },

        // Pure logic (spaced repetition, streak, daily queue) in Node.
        { name: 'unit', testDir: './tests/unit' },

        // E2E on desktop and mobile (both on Chromium to keep CI fast).
        { name: 'desktop-chrome', testDir: './tests/e2e', use: { ...devices['Desktop Chrome'] } },
        { name: 'mobile-chrome', testDir: './tests/e2e', use: { ...devices['Pixel 7'] } }
    ],

    webServer: {
        command: 'node scripts/serve.js',
        url: `http://localhost:${PORT}`,
        reuseExistingServer: !isCI,
        env: { PORT: String(PORT) }
    }
});
