/**
 * Memory visuals in the real page: where they appear, the sliding scale marker,
 * the sentence that rebuilds itself, and reduced motion.
 */
import { test, expect } from '../fixtures';
import { readyTopics, topics } from '../helpers/data';

const figures = (v: any) => (v ? (Array.isArray(v) ? v : [v]) : []);
const words = (list: any[]) => list.map(t => (typeof t === 'string' ? t : t.t));

test.describe('Memory visuals', () => {
    test('Modal Verbs: the map starts with the certainty and obligation scales', async ({ topic }) => {
        await topic.open('modal-verbs');
        const scales = topic.introVisual.getByTestId('visual-scale');
        await expect(scales).toHaveCount(2);
        await expect(scales.nth(0)).toContainText('Шкала впевненості');
        await expect(scales.nth(1)).toContainText('Шкала обов\'язку');
    });

    test('the scale marker slides to the word of the selected card', async ({ topic }) => {
        await topic.open('modal-verbs');
        await topic.overviewItem('must_deduction').click();

        const scale = topic.overviewVisual.getByTestId('visual-scale');
        await expect(scale.locator('[data-active="true"]')).toHaveText(/must/);
        // 5 words: "must" is the 5th, centred at 90% of the track.
        await expect.poll(() => topic.markerLeft(scale)).toBe(90);

        await topic.overviewItem('cant_deduction').click();
        await expect.poll(() => topic.markerLeft(topic.overviewVisual.getByTestId('visual-scale'))).toBe(10);
    });

    test('a transform rebuilds the sentence and can go back', async ({ topic }) => {
        const spec = topics.inversion.overview.intro.visual;
        await topic.open('inversion');
        const figure = topic.introVisual.getByTestId('visual-transform');

        expect(await topic.transformWords(figure)).toEqual(words(spec.from));
        await expect(figure.getByTestId('visual-transform-label')).toHaveText(spec.fromLabel);

        await figure.getByTestId('visual-transform-play').click();
        await expect.poll(() => topic.transformWords(figure)).toEqual(words(spec.to));
        await expect(figure.getByTestId('visual-transform-label')).toHaveText(spec.toLabel);

        await figure.getByTestId('visual-transform-play').click();
        await expect.poll(() => topic.transformWords(figure)).toEqual(words(spec.from));
    });

    test('moving words fly from their old place, unless the user prefers reduced motion', async ({ topic, page }) => {
        await topic.open('inversion');
        const figure = topic.introVisual.getByTestId('visual-transform');
        // "Never" moves from the 3rd place to the 1st: during the 0.65 s flight it is shifted from its new place.
        const moving = (el: Element) => getComputedStyle(el).transform !== 'none';
        await figure.getByTestId('visual-transform-play').click();
        expect(await figure.locator('[data-k="never"]').evaluate(moving)).toBe(true);

        await page.emulateMedia({ reducedMotion: 'reduce' });
        await topic.open('inversion');
        await topic.introVisual.getByTestId('visual-transform-play').click();
        expect(await topic.introVisual.locator('[data-k="never"]').evaluate(moving)).toBe(false);
    });

    test('with reduced motion the scale marker is already in place', async ({ topic, page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await topic.open('modal-verbs');
        await topic.overviewItem('must_deduction').click();
        expect(await topic.markerLeft(topic.overviewVisual.getByTestId('visual-scale'))).toBe(90);
    });
});

// Every card and pair shows exactly the pictures its data describes, in every topic.
for (const entry of readyTopics) {
    const data = topics[entry.id];
    const items = data.overview ? data.overview.items : [];
    const pairs = data.versus ? data.versus.pairs : [];
    if (!items.some((i: any) => i.visual) && !pairs.some((p: any) => p.visual) && !data.overview?.intro.visual) continue;

    test(`"${entry.id}": every card and pair shows its memory pictures`, async ({ topic }) => {
        if (data.overview) {
            await topic.open(entry.id, 'overview');
            await expect(topic.introVisual.locator('figure[data-visual]')).toHaveCount(figures(data.overview.intro.visual).length);
            for (const item of items) {
                await topic.overviewItem(item.id).click();
                await expect(topic.overviewVisual.locator('figure[data-visual]'), `card ${item.id}`).toHaveCount(figures(item.visual).length);
            }
        }
        await topic.open(entry.id, 'versus');
        for (const pair of pairs) {
            await topic.versusButton(pair.id).click();
            await expect(topic.versusTitle).toHaveText(pair.title);
            await expect(topic.versusVisual.locator('figure[data-visual]'), `pair ${pair.id}`).toHaveCount(figures(pair.visual).length);
        }
    });
}
