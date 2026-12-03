import { test, expect } from '../fixtures';
import type { TabId } from '../pages/topic.page';

const TOPIC = 'perfect-tenses';
const TABS: TabId[] = ['timeline', 'versus', 'trainer'];

test.describe('Навігація по вкладках', () => {
    test('за замовчуванням відкрита перша вкладка', async ({ topic }) => {
        await topic.open(TOPIC);
        await expect(topic.section('timeline')).toBeVisible();
        await expect(topic.section('versus')).toBeHidden();
        await expect(topic.section('trainer')).toBeHidden();
        await expect(topic.tabButton('timeline')).toHaveAttribute('aria-selected', 'true');
    });

    for (const tab of TABS) {
        test(`вкладка «${tab}»: перемикання показує тільки її та оновлює хеш`, async ({ topic, page }) => {
            await topic.open(TOPIC);
            await topic.openTab(tab);

            await expect(page).toHaveURL(new RegExp(`#${tab}$`));
            for (const other of TABS.filter(t => t !== tab)) {
                await expect(topic.section(other)).toBeHidden();
            }
            await expect(topic.tabButton(tab)).toHaveAttribute('aria-selected', 'true');
        });

        test(`пряме посилання #${tab} відкриває цю вкладку`, async ({ topic }) => {
            await topic.open(TOPIC, tab);
            await expect(topic.section(tab)).toBeVisible();
        });
    }

    test('бейдж вкладки тренажера показує кількість питань', async ({ topic, page }) => {
        await topic.open(TOPIC);
        const total = await page.evaluate(id => (window as any).EP.topics[id].trainer.questions.length, TOPIC);
        await expect(topic.tabButton('trainer')).toContainText(String(total));
    });

    test('невідомий хеш відкриває першу вкладку', async ({ topic, page }) => {
        await page.goto(`/topic.html?id=${TOPIC}#does-not-exist`);
        await expect(topic.section('timeline')).toBeVisible();
    });
});

test.describe('Помилкові адреси теми', () => {
    const cases = [
        { name: 'невідома тема', url: '/topic.html?id=nope', message: /не знайдено/ },
        { name: 'запланована тема', url: '/topic.html?id=conditionals', message: /в розробці/ },
        { name: 'без параметра id', url: '/topic.html', message: /не обрано/ }
    ];

    for (const c of cases) {
        test(`${c.name} → зрозуміле повідомлення і шлях назад`, async ({ topic, page }) => {
            await page.goto(c.url);
            await expect(topic.error).toBeVisible();
            await expect(topic.error).toContainText(c.message);
            await expect(topic.error.getByRole('link', { name: /До списку тем/ })).toHaveAttribute('href', 'index.html');
        });
    }
});
