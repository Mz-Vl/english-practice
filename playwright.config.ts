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
        // Перевірка контенту тем (без браузера): схема, унікальність ID, коректність відповідей.
        { name: 'content', testDir: './tests/content' },

        // E2E на десктопі та мобільному (обидва на Chromium, щоб CI був швидким).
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
