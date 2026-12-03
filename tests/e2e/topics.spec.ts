/**
 * Smoke tests generated from the registry: every ready topic gets them automatically,
 * so a new topic is covered as soon as it is added to data/topics.js.
 */
import { test, expect } from '../fixtures';
import { readyTopics, topics } from '../helpers/data';
import type { TabId } from '../pages/topic.page';

for (const entry of readyTopics) {
    const topic = topics[entry.id];
    const tabs = topic.modules as TabId[];

    test.describe(`Topic "${entry.id}" smoke`, () => {
        test('home card opens the topic with its title', async ({ home, page }) => {
            await home.open();
            await home.openTopic(entry.id);
            await expect(page).toHaveURL(new RegExp(`id=${entry.id}`));
            await expect(page).toHaveTitle(new RegExp(topic.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
        });

        test('every tab renders content', async ({ topic: page }) => {
            await page.open(entry.id);
            for (const tab of tabs) {
                await page.openTab(tab);
                await expect(page.section(tab)).not.toBeEmpty();
            }
        });

        if (topic.trainer) {
            test('trainer accepts a correct answer', async ({ topic: page }) => {
                await page.open(entry.id, 'trainer');
                expect((await page.progress()).total).toBe(topic.trainer.questions.length);
                await page.answer(entry.id, true);
                await expect(page.feedback).toHaveAttribute('data-result', 'correct');
            });
        }
    });
}
