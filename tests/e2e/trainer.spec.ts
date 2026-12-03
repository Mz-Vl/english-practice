import { test, expect } from '../fixtures';

const TOPIC = 'perfect-tenses';

test.describe('Trainer', () => {
    test.beforeEach(async ({ topic }) => {
        await topic.open(TOPIC, 'trainer');
    });

    test('correct answer: green feedback, streak and accuracy grow', async ({ topic }) => {
        const q = await topic.answer(true);

        await expect(topic.feedback).toHaveAttribute('data-result', 'correct');
        await expect(topic.sentenceBlank).toHaveText(q.options[q.correct]);
        await expect(topic.statStreak).toHaveText('1');
        await expect(topic.statAccuracy).toHaveText('100%');
    });

    test('wrong answer: red feedback, streak resets', async ({ topic }) => {
        await topic.answer(true);
        await topic.nextButton.click();
        const q = await topic.answer(false);

        await expect(topic.feedback).toHaveAttribute('data-result', 'wrong');
        await expect(topic.sentenceBlank).toHaveText(q.options[q.correct]); // the correct option is revealed
        await expect(topic.statStreak).toHaveText('0');
        await expect(topic.statAccuracy).toHaveText('50%');
    });

    test('the category is shown only after answering (it can give the answer away)', async ({ topic }) => {
        await expect(topic.quizCategory).toBeEmpty();
        const q = await topic.answer(false);
        await expect(topic.quizCategory).toHaveText(q.category);
        await topic.nextButton.click();
        await expect(topic.quizCategory).toBeEmpty();
    });

    test('options are locked after answering (a second click is not counted)', async ({ topic }) => {
        const q = await topic.answer(true);
        for (let i = 0; i < q.options.length; i++) {
            await expect(topic.option(i)).toBeDisabled();
        }
        await expect(topic.statAccuracy).toHaveText('100%');
    });

    test('progress advances with every question', async ({ topic }) => {
        const start = await topic.progress();
        expect(start.current).toBe(1);

        await topic.answer(true);
        await topic.nextButton.click();
        expect((await topic.progress()).current).toBe(2);
    });

    test('filters narrow the question set according to the data', async ({ topic, page }) => {
        const filters: { id: string; match: Record<string, unknown> }[] =
            await page.evaluate(id => (window as any).EP.topics[id].trainer.filters, TOPIC);
        const questions: Record<string, unknown>[] =
            await page.evaluate(id => (window as any).EP.topics[id].trainer.questions, TOPIC);

        for (const f of filters) {
            const expected = questions.filter(q => Object.entries(f.match).every(([k, v]) => q[k] === v)).length;
            await topic.filter(f.id).click();
            await expect(topic.filter(f.id)).toHaveAttribute('aria-pressed', 'true');
            expect((await topic.progress()).total, `filter ${f.id}`).toBe(expected);
        }

        await topic.filter('all').click();
        expect((await topic.progress()).total).toBe(questions.length);
    });

    test('full session: summary, retry mistakes and restart', async ({ topic }) => {
        await topic.filter('continuous').click();
        const { total } = await topic.progress();

        // Answer the 1st, 3rd, 5th... question correctly and the rest wrongly.
        let wrong = 0;
        for (let i = 0; i < total; i++) {
            const correctly = i % 2 === 0;
            if (!correctly) wrong++;
            await topic.answer(correctly);
            if (i === total - 1) await expect(topic.nextButton).toContainText('Завершити');
            await topic.nextButton.click();
        }

        await expect(topic.summary).toBeVisible();
        await expect(topic.quizCard).toBeHidden();
        await expect(topic.sumCorrect).toHaveText(String(total - wrong));
        await expect(topic.sumWrong).toHaveText(String(wrong));
        await expect(topic.sumPercent).toHaveText(`${Math.round(((total - wrong) / total) * 100)}%`);

        // Retry only the mistakes.
        await expect(topic.retryMistakes).toContainText(String(wrong));
        await topic.retryMistakes.click();
        await expect(topic.quizCard).toBeVisible();
        expect(await topic.progress()).toEqual({ current: 1, total: wrong });

        // Restart brings back the full set for the current filter.
        for (let i = 0; i < wrong; i++) {
            await topic.answer(true);
            await topic.nextButton.click();
        }
        await expect(topic.retryMistakes).toBeHidden(); // no mistakes during the retry
        await topic.restart.click();
        expect(await topic.progress()).toEqual({ current: 1, total });
    });
});
