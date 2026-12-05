import { test, expect } from '../fixtures';
import type { Locator } from '@playwright/test';

/**
 * The details panel opens right under the row of the clicked button (no scrolling down past
 * the other buttons) and its beginning is on screen. Measured in one frame.
 */
async function expectPanelUnder(button: Locator, panel: Locator) {
    await expect(panel).toBeVisible();
    const box = await button.evaluate((btn, panelEl) => {
        const b = btn.getBoundingClientRect();
        const p = (panelEl as HTMLElement).getBoundingClientRect();
        const others = [...btn.parentElement!.querySelectorAll('[data-action="select"]')]
            .map(el => el.getBoundingClientRect())
            .filter(r => r.top > b.top + 2);
        return { btnBottom: b.bottom, panelTop: p.top, firstBelow: Math.min(Infinity, ...others.map(r => r.top)), vh: window.innerHeight };
    }, await panel.elementHandle());
    expect(box.panelTop).toBeGreaterThanOrEqual(box.btnBottom);
    expect(box.panelTop - box.btnBottom).toBeLessThan(24);
    expect(box.firstBelow).toBeGreaterThan(box.panelTop); // the next rows of buttons come after the panel
    expect(box.panelTop).toBeLessThan(box.vh);
}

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

    test('animation walks through the steps in order and finishes', async ({ topic, page }) => {
        await expect(topic.timelineSteps).toHaveCount(3);
        await expect.poll(() => topic.stepStates()).toEqual(['done', 'done', 'done']);

        // Record every distinct step-state snapshot instead of polling: transient
        // states last < 1s, so polling would be timing-dependent (flaky).
        await page.evaluate(() => {
            const list = document.querySelector('[data-testid="timeline-steps"]')!;
            const snapshot = () => [...list.querySelectorAll<HTMLElement>('[data-step]')].map(li => li.dataset.state).join(',');
            const log: string[] = [];
            (window as any).__stepLog = log;
            new MutationObserver(() => {
                const s = snapshot();
                if (log[log.length - 1] !== s) log.push(s);
            }).observe(list, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-state'] });
        });

        await topic.replayButton.click();
        await expect.poll(() => topic.stepStates()).toEqual(['done', 'done', 'done']);

        const log: string[] = await page.evaluate(() => (window as any).__stepLog);
        expect(log).toEqual([
            'active,pending,pending',
            'done,active,pending',
            'done,done,active',
            'done,done,done'
        ]);
    });

    test('step labels depend on the tense type', async ({ topic }) => {
        await expect(topic.timelineSteps.first()).toContainText('Дія відбулась');
        await topic.tenseButton('present_perfect_cont').click();
        await expect(topic.timelineSteps.first()).toContainText('Процес стартував');
    });

    test('rapid tense switching does not break the animation', async ({ topic }) => {
        for (const id of ['past_perfect', 'future_perfect_cont', 'present_perfect', 'past_perfect_cont']) {
            await topic.tenseButton(id).click();
        }
        await expect(topic.timelineBadge).toHaveText('Past Perfect Continuous');
        await expect.poll(() => topic.stepStates()).toEqual(['done', 'done', 'done']);
        await expect(topic.timelineSvg.locator('[data-anim="bar"]')).toHaveCount(1);
        await expect(topic.timelineSvg.locator('[data-anim="bridge"]')).toHaveCount(0);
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

test.describe('Animation with prefers-reduced-motion', () => {
    test.use({ reducedMotion: 'reduce' });

    // Reduced motion: no smooth scroll, so positions can be measured right after the click.
    test('the diagram opens right under the chosen tense', async ({ topic, page }) => {
        await topic.open(TOPIC);
        const tenses: { id: string }[] = await page.evaluate(id => (window as any).EP.topics[id].timeline.items, TOPIC);
        for (const id of [tenses[tenses.length - 1].id, tenses[0].id, tenses[4].id]) {
            await topic.tenseButton(id).click();
            await expectPanelUnder(topic.tenseButton(id), page.getByTestId('timeline-panel'));
        }
    });

    test('diagram is shown in its final state right away, without animation', async ({ topic }) => {
        await topic.open(TOPIC);
        expect(await topic.stepStates()).toEqual(['done', 'done', 'done']);
        const running = await topic.timelineSvg.evaluate(svg =>
            svg.getAnimations({ subtree: true }).filter(a => a.playState === 'running' && !(a instanceof CSSAnimation)).length);
        expect(running).toBe(0);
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

    test('the comparison opens right under the chosen pair', async ({ topic, page }) => {
        await topic.open(TOPIC, 'versus');
        const pairs: { id: string }[] = await page.evaluate(id => (window as any).EP.topics[id].versus.pairs, TOPIC);
        // The tab was hidden on load: the first pair is placed once it becomes visible.
        await expectPanelUnder(topic.versusButton(pairs[0].id), page.getByTestId('versus-card'));
        for (const pair of [...pairs].reverse()) {
            await topic.versusButton(pair.id).click();
            await expectPanelUnder(topic.versusButton(pair.id), page.getByTestId('versus-card'));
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
