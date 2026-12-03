import { test, expect } from '../fixtures';

const TOPIC = 'perfect-tenses';

test.describe('Візуальна карта часів', () => {
    test.beforeEach(async ({ topic }) => {
        await topic.open(TOPIC);
    });

    test('за замовчуванням обрано Present Perfect', async ({ topic }) => {
        await expect(topic.timelineBadge).toHaveText('Present Perfect');
        await expect(topic.tenseButton('present_perfect')).toHaveAttribute('aria-pressed', 'true');
        await expect(topic.tenseFormula).toContainText('have / has');
    });

    test('кожен час відкривається і малює свій таймлайн', async ({ topic, page }) => {
        const tenses: { id: string; name: string; category: string; timeline: { anchorLabel: string } }[] =
            await page.evaluate(id => (window as any).EP.topics[id].timeline.items, TOPIC);

        for (const tense of tenses) {
            await topic.tenseButton(tense.id).click();

            await expect(topic.timelineBadge).toHaveText(tense.name);
            await expect(topic.tenseButton(tense.id)).toHaveAttribute('aria-pressed', 'true');
            await expect(topic.tenseEssence).not.toBeEmpty();
            await expect(topic.timelineSvg).toContainText(tense.timeline.anchorLabel);

            // Perfect — місток-дуга (path); Perfect Continuous — смуга тривалості (rect з градієнтом).
            const shape = tense.category === 'perfect'
                ? topic.timelineSvg.locator('path[stroke="url(#perfectBridgeGrad)"]')
                : topic.timelineSvg.locator('rect[fill="url(#durationGrad)"]');
            await expect(shape).toHaveCount(1);
        }
    });

    test('шпаргалка формул відкривається і закривається', async ({ topic }) => {
        await expect(topic.cheatSheet).toBeHidden();
        await topic.cheatToggle.click();
        await expect(topic.cheatSheet).toBeVisible();
        await expect(topic.cheatSheet).toContainText('been doing');
        await topic.cheatSheet.getByRole('button', { name: /Закрити/ }).click();
        await expect(topic.cheatSheet).toBeHidden();
    });
});

test.describe('Битва часів', () => {
    test('кожна пара відкривається з прикладами та лайфхаком', async ({ topic, page }) => {
        await topic.open(TOPIC, 'versus');
        const pairs: { id: string; title: string }[] =
            await page.evaluate(id => (window as any).EP.topics[id].versus.pairs, TOPIC);

        await expect(topic.versusTitle).toHaveText(pairs[0].title);

        for (const pair of pairs) {
            await topic.versusButton(pair.id).click();
            await expect(topic.versusTitle).toHaveText(pair.title);
            await expect(topic.versusButton(pair.id)).toHaveAttribute('aria-pressed', 'true');
            await expect(topic.section('versus')).toContainText('Швидкий тест у голові');
        }
    });
});

test.describe('Тема оформлення', () => {
    test('перемикач змінює тему і запам\'ятовує вибір після перезавантаження', async ({ home, page }) => {
        await home.open();
        const isDark = () => page.evaluate(() => document.documentElement.classList.contains('dark'));

        const before = await isDark();
        await home.themeToggle.click();
        expect(await isDark()).toBe(!before);

        await page.reload();
        expect(await isDark()).toBe(!before);
    });
});
