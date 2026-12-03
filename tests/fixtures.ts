import { test as base, expect } from '@playwright/test';
import fs from 'fs';
import { HomePage } from './pages/home.page';
import { TopicPage } from './pages/topic.page';
import { DailyPage } from './pages/daily.page';

type Fixtures = {
    home: HomePage;
    topic: TopicPage;
    daily: DailyPage;
    /** JS errors collected during the test. Asserted automatically after every test. */
    jsErrors: string[];
};

/**
 * Offline mode: when TAILWIND_CSS_FILE points to a prebuilt Tailwind CSS file,
 * requests to the Tailwind CDN and Google Fonts are fulfilled locally.
 * Not used in CI: there the page loads the real CDN, exactly like on GitHub Pages.
 */
const offlineCss = process.env.TAILWIND_CSS_FILE ? fs.readFileSync(process.env.TAILWIND_CSS_FILE, 'utf8') : null;

export const test = base.extend<Fixtures>({
    page: async ({ page }, use) => {
        if (offlineCss) {
            await page.route('https://cdn.tailwindcss.com/**', route => route.fulfill({
                contentType: 'application/javascript',
                body: `window.tailwind = {};
                       (function () { var s = document.createElement('style'); s.textContent = ${JSON.stringify(offlineCss)}; document.head.appendChild(s); })();`
            }));
            await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
        }
        await use(page);
    },

    jsErrors: [async ({ page }, use) => {
        const errors: string[] = [];
        page.on('pageerror', err => errors.push(`pageerror: ${err.message}`));
        page.on('console', msg => {
            if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
        });
        await use(errors);
        expect(errors, 'The page must not produce JS errors').toEqual([]);
    }, { auto: true }],

    home: async ({ page }, use) => {
        await use(new HomePage(page));
    },

    topic: async ({ page }, use) => {
        await use(new TopicPage(page));
    },

    daily: async ({ page }, use) => {
        await use(new DailyPage(page));
    }
});

export { expect };
