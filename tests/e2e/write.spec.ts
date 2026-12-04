import { test, expect } from '../fixtures';
import { readyTopics, topics } from '../helpers/data';

const TOPIC = 'passive-voice';
const tasks: any[] = topics[TOPIC].write.tasks;

test.describe('Write it yourself', () => {
    test.beforeEach(async ({ topic }) => {
        await topic.open(TOPIC, 'write');
        await expect(topic.writeProgress).toHaveText(`Завдання 1 з ${tasks.length}`);
    });

    test('a correct answer is accepted, shown in the sentence and saved to progress', async ({ topic, page }) => {
        // The category often names the answer ("avoid + -ing"), so it is hidden until the check.
        await expect(topic.writeCategory).toBeEmpty();
        const task = await topic.write(true);

        await expect(topic.writeFeedback).toHaveAttribute('data-result', 'correct');
        await expect(topic.writeCategory).toHaveText(task.category);
        await expect(page.getByTestId('write-feedback-title')).toHaveText('✅ Правильно!');
        await expect(topic.writeSentence).toContainText(task.answers[0]);
        await expect(topic.writeYours).toBeEmpty();
        await expect(topic.writeScore).toHaveText('1');
        await expect(topic.writeInput).toBeDisabled();

        const progress = await page.evaluate(() => JSON.parse(localStorage.getItem('ep_progress_v1') || '{}'));
        expect(progress.cards[`${TOPIC}:${task.id}`]).toMatchObject({ box: 1, correct: 1 });
    });

    test('a wrong answer shows the marked attempt, the model answer and the explanation', async ({ topic }) => {
        const task = await topic.currentTask();
        // Keep the first word of the model answer and spoil the rest.
        const first = task.answers[0].split(' ')[0];
        await topic.typeAnswer(`${first} wrongword`, { submitWith: 'button' });

        await expect(topic.writeFeedback).toHaveAttribute('data-result', 'wrong');
        await expect(topic.writeYours.locator('span').filter({ hasText: /^wrongword$/ })).toHaveClass(/line-through/);
        await expect(topic.writeYours.locator('span').filter({ hasText: new RegExp(`^${first.toLowerCase()}$`) })).not.toHaveClass(/line-through/);
        await expect(topic.writeAnswer).toHaveText(task.answers[0]);
        await expect(topic.writeFeedback).toContainText(task.explanation);
        await expect(topic.writeScore).toHaveText('0');
    });

    test('hint and empty input', async ({ topic }) => {
        const task = await topic.currentTask();
        await expect(topic.writeHint).toBeHidden();
        await expect(topic.writeCategory).toBeEmpty();
        await topic.writeHintButton.click();
        await expect(topic.writeHint).toHaveText(`💡 ${task.hint}`);
        // Asking for a hint also reveals the category.
        await expect(topic.writeCategory).toHaveText(task.category);
        await expect(topic.writeInput).toBeFocused();

        // Submitting nothing is not counted as an answer.
        await topic.writeInput.press('Enter');
        await expect(topic.writeFeedback).toBeHidden();
        await expect(topic.writeInput).toBeEnabled();
    });

    test('keyboard only: Enter checks, Enter again goes to the next task', async ({ topic }) => {
        await topic.write(true);
        await expect(topic.writeNext).toBeFocused();
        await topic.writeNext.press('Enter');
        await expect(topic.writeProgress).toHaveText(`Завдання 2 з ${tasks.length}`);
        await expect(topic.writeInput).toBeFocused();
        await expect(topic.writeInput).toHaveValue('');
    });

    test('mistakes can be retried at the end', async ({ topic }) => {
        for (let i = 0; i < tasks.length; i++) {
            await topic.write(i >= 2);
            await topic.writeNext.click();
        }
        await expect(topic.writeSumCorrect).toHaveText(String(tasks.length - 2));
        await expect(topic.writeSumWrong).toHaveText('2');

        await topic.writeRetry.click();
        await expect(topic.writeProgress).toHaveText('Завдання 1 з 2');
        await topic.write(true);
        await topic.writeNext.click();
        await topic.write(true);
        await topic.writeNext.click();
        await expect(topic.writeSumCorrect).toHaveText('2');

        await topic.writeRestart.click();
        await expect(topic.writeProgress).toHaveText(`Завдання 1 з ${tasks.length}`);
    });
});

// Every topic with a "write" tab: each task renders its prompt and accepts its own answer
// typed carelessly (upper case, a full stop, contractions).
for (const entry of readyTopics.filter(t => topics[t.id].write)) {
    const all: any[] = topics[entry.id].write.tasks;

    test(`"${entry.id}": every write task renders its prompt and accepts its answer`, async ({ topic }) => {
        // One pass through the whole topic: vocabulary topics have up to 60 tasks, so the budget
        // grows with the number of tasks (about 0.5 s per task on CI) instead of the default 30 s.
        test.setTimeout(Math.max(30_000, all.length * 1_500));
        await topic.open(entry.id, 'write');
        for (let i = 0; i < all.length; i++) {
            const task = await topic.currentTask();
            if (task.verb) await expect(topic.writeSentence).toContainText(`(${task.verb})`);
            if (task.active) await expect(topic.writeActive).toContainText(task.active);
            else await expect(topic.writeActive).toBeHidden();

            const typed = `${task.answers[0].replace(/^(\w+) not\b/, "$1n't").toUpperCase()}.`;
            await topic.typeAnswer(typed);
            await expect(topic.writeFeedback, `task ${task.id}: "${typed}"`).toHaveAttribute('data-result', 'correct');
            await topic.writeNext.click();
        }
        await expect(topic.writeSummary).toBeVisible();
        await expect(topic.writeSumCorrect).toHaveText(String(all.length));
        await expect(topic.writeRetry).toBeHidden();
    });
}
