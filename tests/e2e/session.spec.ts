import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';

/**
 * A running session (trainer, write, daily mix) survives a page reload on the same day.
 * Answers are recorded once: restoring a session must not count or record them again.
 */
const TOPIC = 'perfect-tenses';
const WRITE_TOPIC = 'passive-voice';
const NOW = new Date('2026-05-10T10:00:00');
const NEXT_DAY = new Date('2026-05-11T10:00:00');

const storedProgress = (page: Page) =>
    page.evaluate(() => JSON.parse(localStorage.getItem('ep_progress_v1') || '{"cards":{}}'));

test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(NOW);
});

test.describe('Trainer session', () => {
    test('reload keeps the filter, the position and the stats', async ({ topic, page }) => {
        await topic.open(TOPIC, 'trainer');
        const filterId: string = await page.evaluate(id => (window as any).EP.topics[id].trainer.filters[0].id, TOPIC);
        await topic.filter(filterId).click();
        const { total } = await topic.progress();

        const answered: number[] = [];
        for (let i = 0; i < 3; i++) {
            answered.push((await topic.answer(true)).id);
            await topic.nextButton.click();
        }
        const current = await topic.currentQuestion();

        await page.reload();

        await expect(topic.filter(filterId)).toHaveAttribute('aria-pressed', 'true');
        await expect(topic.filter('all')).toHaveAttribute('aria-pressed', 'false');
        await expect(topic.quizProgress).toHaveText(`Питання 4 з ${total}`);
        await expect(topic.statStreak).toHaveText('3');
        await expect(topic.statAccuracy).toHaveText('100%');
        expect((await topic.currentQuestion()).id).toBe(current.id);
        await expect(topic.feedback).toBeHidden();

        const progress = await storedProgress(page);
        for (const id of answered) expect(progress.cards[`${TOPIC}:${id}`].seen).toBe(1);
    });

    test('reload right after answering shows the answer without counting it again', async ({ topic, page }) => {
        await topic.open(TOPIC, 'trainer');
        const q = await topic.answer(false);

        await page.reload();

        await expect(topic.feedback).toHaveAttribute('data-result', 'wrong');
        await expect(topic.sentenceBlank).toHaveText(q.options[q.correct]);
        await expect(topic.quizCategory).toHaveText(q.category);
        for (let i = 0; i < q.options.length; i++) await expect(topic.option(i)).toBeDisabled();
        await expect(topic.statAccuracy).toHaveText('0%');
        expect((await storedProgress(page)).cards[`${TOPIC}:${q.id}`].seen).toBe(1);

        // The session goes on from there.
        await topic.nextButton.click();
        await expect(topic.quizProgress).toContainText('Питання 2 з');
    });

    test('a finished session reloads to its summary; "restart" starts over', async ({ topic, page }) => {
        await topic.open(TOPIC, 'trainer');
        // Narrow down to the smallest filter to finish quickly.
        const filterId: string = await page.evaluate(id => {
            const t = (window as any).EP.topics[id].trainer;
            const count = (f: any) => t.questions.filter((q: any) => Object.entries(f.match).every(([k, v]) => q[k] === v)).length;
            return [...t.filters].sort((a: any, b: any) => count(a) - count(b))[0].id;
        }, TOPIC);
        await topic.filter(filterId).click();
        const { total } = await topic.progress();
        for (let i = 0; i < total; i++) {
            await topic.answer(i !== 0);
            await topic.nextButton.click();
        }
        await expect(topic.summary).toBeVisible();

        await page.reload();

        await expect(topic.summary).toBeVisible();
        await expect(topic.quizCard).toBeHidden();
        await expect(topic.sumCorrect).toHaveText(String(total - 1));
        await expect(topic.sumWrong).toHaveText('1');
        await expect(topic.retryMistakes).toBeVisible();

        await topic.restart.click();
        await expect(topic.quizProgress).toHaveText(`Питання 1 з ${total}`);
        await expect(topic.statStreak).toHaveText('0');
    });

    test('the next day starts a fresh session', async ({ topic, page }) => {
        await topic.open(TOPIC, 'trainer');
        await topic.answer(true);
        await topic.nextButton.click();

        await page.clock.setFixedTime(NEXT_DAY);
        await page.reload();

        await expect(topic.quizProgress).toContainText('Питання 1 з');
        await expect(topic.statStreak).toHaveText('0');
        await expect(topic.filter('all')).toHaveAttribute('aria-pressed', 'true');
    });

    test('a saved session that no longer matches the data is dropped', async ({ topic, page }) => {
        await topic.open(TOPIC, 'trainer');
        await topic.answer(true);
        await page.evaluate(key => {
            const s = JSON.parse(localStorage.getItem(key)!);
            s.queue[0] = ':does-not-exist';
            localStorage.setItem(key, JSON.stringify(s));
        }, `ep_session_v1:${TOPIC}:trainer`);

        await page.reload();

        await expect(topic.quizProgress).toContainText('Питання 1 з');
        await expect(topic.statStreak).toHaveText('0');
        await expect(topic.feedback).toBeHidden();
    });
});

test.describe('Write session', () => {
    test('reload keeps the position, the score and a checked answer', async ({ topic, page }) => {
        await topic.open(WRITE_TOPIC, 'write');
        await topic.write(true);
        await topic.writeNext.click();
        const task = await topic.write(false);

        await page.reload();

        await expect(topic.writeProgress).toContainText('Завдання 2 з');
        await expect(topic.writeScore).toHaveText('1');
        expect((await topic.currentTask()).id).toBe(task.id);
        await expect(topic.writeFeedback).toHaveAttribute('data-result', 'wrong');
        await expect(topic.writeInput).toHaveValue('definitely wrong');
        await expect(topic.writeInput).toBeDisabled();
        await expect(topic.writeAnswer).toHaveText(task.answers[0]);

        await topic.writeNext.click();
        await expect(topic.writeProgress).toContainText('Завдання 3 з');
        await expect(topic.writeInput).toBeEnabled();
    });
});

test.describe('Daily mix session', () => {
    test('reload resumes the round instead of building a new one', async ({ daily, topic, page }) => {
        await daily.open();
        const first = await topic.answer(true);
        await topic.nextButton.click();
        const second = await topic.currentQuestion();

        await page.reload();

        await expect(topic.quizProgress).toHaveText('Питання 2 з 12');
        const current = await topic.currentQuestion();
        expect([current.topicId, current.id]).toEqual([second.topicId, second.id]);
        await expect(daily.today).toHaveText('1 / 10');
        expect((await storedProgress(page)).cards[`${first.topicId}:${first.id}`].seen).toBe(1);
    });

    test('a progress reset drops every saved session', async ({ daily, topic, page }) => {
        await topic.open(TOPIC, 'trainer');
        await topic.answer(true);
        await daily.open();
        await topic.answer(true);
        await topic.nextButton.click();

        await daily.openBackup();
        page.once('dialog', d => d.accept());
        await daily.resetButton.click();
        await expect(topic.quizProgress).toHaveText('Питання 1 з 12');
        // Only the new round is saved: the topic session is gone too.
        expect(await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('ep_session_v1:')))).toEqual(['ep_session_v1:daily']);

        await page.reload();
        await expect(topic.quizProgress).toHaveText('Питання 1 з 12');
        await expect(daily.today).toHaveText('0 / 10');
    });
});
