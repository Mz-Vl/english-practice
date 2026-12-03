import { test as base, expect } from '@playwright/test';
import fs from 'fs';
import { HomePage } from './pages/home.page';
import { TopicPage } from './pages/topic.page';

type Fixtures = {
    home: HomePage;
    topic: TopicPage;
    /** Помилки JS, зібрані під час тесту. Автоматично перевіряються після кожного тесту. */
    jsErrors: string[];
};

/**
 * Режим без інтернету: якщо задано TAILWIND_CSS_FILE (зібраний Tailwind CSS),
 * запити до CDN Tailwind і Google Fonts підміняються локальними відповідями.
 * У CI не використовується: там сторінка вантажить справжній CDN, як на GitHub Pages.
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
        expect(errors, 'На сторінці не має бути JS-помилок').toEqual([]);
    }, { auto: true }],

    home: async ({ page }, use) => {
        await use(new HomePage(page));
    },

    topic: async ({ page }, use) => {
        await use(new TopicPage(page));
    }
});

export { expect };
