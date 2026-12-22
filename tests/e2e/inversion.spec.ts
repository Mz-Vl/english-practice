import { test, expect } from '../fixtures';
import { topics } from '../helpers/data';

/** Inversion is an unusual topic: the map starts with a gentle path, and the trainer has an easy filter. */
const TOPIC = 'inversion';

test.describe('Inversion: a gentle start', () => {
    test('the map explains the 3 steps and the order to learn the triggers in', async ({ topic, page }) => {
        await topic.open(TOPIC);
        const steps = page.getByTestId('inversion-start');
        await expect(steps).toBeVisible();
        await expect(steps).toContainText('Rarely do I work');
        const order = page.getByTestId('inversion-order');
        await expect(order.locator('li')).toHaveCount(4);
        await expect(order.locator('li').first()).toContainText('So do I');
    });

    test('"🌱 Для початку" in the trainer keeps only the simple questions', async ({ topic }) => {
        const questions: any[] = topics[TOPIC].trainer.questions;
        const easy = questions.filter(q => !q.tricky);
        expect(easy.length).toBeGreaterThan(5);

        await topic.open(TOPIC, 'trainer');
        await topic.filter('easy').click();
        await expect(topic.filter('easy')).toHaveAttribute('aria-pressed', 'true');
        expect((await topic.progress()).total).toBe(easy.length);
        for (let i = 0; i < 3; i++) {
            const q = await topic.answer(true);
            expect(q.tricky, `question #${q.id}`).toBe(false);
            await topic.nextButton.click();
        }
    });
});
