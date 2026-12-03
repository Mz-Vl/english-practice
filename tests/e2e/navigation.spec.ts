import { test, expect } from '../fixtures';
import type { TabId } from '../pages/topic.page';
import { plannedTopics } from '../helpers/data';

const TOPIC = 'perfect-tenses';
const TABS: TabId[] = ['timeline', 'versus', 'trainer'];

test.describe('Tab navigation', () => {
    test('first tab is open by default', async ({ topic }) => {
        await topic.open(TOPIC);
        await expect(topic.section('timeline')).toBeVisible();
        await expect(topic.section('versus')).toBeHidden();
        await expect(topic.section('trainer')).toBeHidden();
        await expect(topic.tabButton('timeline')).toHaveAttribute('aria-selected', 'true');
    });

    for (const tab of TABS) {
        test(`tab "${tab}": switching shows only it and updates the hash`, async ({ topic, page }) => {
            await topic.open(TOPIC);
            await topic.openTab(tab);

            await expect(page).toHaveURL(new RegExp(`#${tab}$`));
            for (const other of TABS.filter(t => t !== tab)) {
                await expect(topic.section(other)).toBeHidden();
            }
            await expect(topic.tabButton(tab)).toHaveAttribute('aria-selected', 'true');
        });

        test(`deep link #${tab} opens that tab`, async ({ topic }) => {
            await topic.open(TOPIC, tab);
            await expect(topic.section(tab)).toBeVisible();
        });
    }

    test('trainer tab badge shows the question count', async ({ topic, page, isMobile }) => {
        test.skip(isMobile, 'The mobile tab strip has no badges: four tabs must fit on a phone screen.');
        await topic.open(TOPIC);
        const total = await page.evaluate(id => (window as any).EP.topics[id].trainer.questions.length, TOPIC);
        await expect(topic.tabButton('trainer')).toContainText(String(total));
    });

    test('unknown hash falls back to the first tab', async ({ topic, page }) => {
        await page.goto(`/topic.html?id=${TOPIC}#does-not-exist`);
        await expect(topic.section('timeline')).toBeVisible();
    });
});

test.describe('Invalid topic URLs', () => {
    const cases = [
        { name: 'unknown topic', url: '/topic.html?id=nope', message: /не знайдено/ },
        ...plannedTopics.slice(0, 1).map(t => ({ name: 'planned topic', url: `/topic.html?id=${t.id}`, message: /в розробці/ })),
        { name: 'missing id parameter', url: '/topic.html', message: /не обрано/ }
    ];

    for (const c of cases) {
        test(`${c.name} → clear message and a way back`, async ({ topic, page }) => {
            await page.goto(c.url);
            await expect(topic.error).toBeVisible();
            await expect(topic.error).toContainText(c.message);
            await expect(topic.error.getByRole('link', { name: /До списку тем/ })).toHaveAttribute('href', 'index.html');
        });
    }
});
