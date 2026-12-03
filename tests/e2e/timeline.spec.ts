import { test, expect } from '../fixtures';

const TOPIC = 'perfect-tenses';

test.describe('Tense map', () => {
    test.beforeEach(async ({ topic }) => {
        await topic.open(TOPIC);
    });

    test('Present Perfect is selected by default', async ({ topic }) => {
        await expect(topic.timelineBadge).toHaveText('Present Perfect');
        await expect(topic.tenseButton('present_perfect')).toHaveAttribute('aria-pressed', 'true');
        await expect(topic.tenseFormula).toContainText('have / has');
    });

    test('every tense opens and draws its own timeline', async ({ topic, page }) => {
        const tenses: { id: string; name: string; category: string; timeline: { anchorLabel: string } }[] =
            await page.evaluate(id => (window as any).EP.topics[id].timeline.items, TOPIC);

        for (const tense of tenses) {
            await topic.tenseButton(tense.id).click();

            await expect(topic.timelineBadge).toHaveText(tense.name);
            await expect(topic.tenseButton(tense.id)).toHaveAttribute('aria-pressed', 'true');
            await expect(topic.tenseEssence).not.toBeEmpty();
            await expect(topic.timelineSvg).toContainText(tense.timeline.anchorLabel);

            // Perfect: a bridge arc (path); Perfect Continuous: a duration bar (gradient rect).
            const shape = tense.category === 'perfect'
                ? topic.timelineSvg.locator('path[stroke="url(#perfectBridgeGrad)"]')
                : topic.timelineSvg.locator('rect[fill="url(#durationGrad)"]');
            await expect(shape).toHaveCount(1);
        }
    });

    test('formula cheat sheet opens and closes', async ({ topic }) => {
        await expect(topic.cheatSheet).toBeHidden();
        await topic.cheatToggle.click();
        await expect(topic.cheatSheet).toBeVisible();
        await expect(topic.cheatSheet).toContainText('been doing');
        await topic.cheatSheet.getByRole('button', { name: /Закрити/ }).click();
        await expect(topic.cheatSheet).toBeHidden();
    });
});

test.describe('Versus', () => {
    test('every pair opens with examples and a lifehack', async ({ topic, page }) => {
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

test.describe('Color theme', () => {
    test('toggle switches the theme and remembers it after reload', async ({ home, page }) => {
        await home.open();
        const isDark = () => page.evaluate(() => document.documentElement.classList.contains('dark'));

        const before = await isDark();
        await home.themeToggle.click();
        expect(await isDark()).toBe(!before);

        await page.reload();
        expect(await isDark()).toBe(!before);
    });
});
