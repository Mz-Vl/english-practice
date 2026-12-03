import { test, expect } from '../fixtures';

const TOPIC = 'perfect-tenses';

test.describe('Тренажер', () => {
    test.beforeEach(async ({ topic }) => {
        await topic.open(TOPIC, 'trainer');
    });

    test('правильна відповідь: зелений фідбек, серія і точність ростуть', async ({ topic }) => {
        const q = await topic.answer(TOPIC, true);

        await expect(topic.feedback).toHaveAttribute('data-result', 'correct');
        await expect(topic.sentenceBlank).toHaveText(q.options[q.correct]);
        await expect(topic.statStreak).toHaveText('1');
        await expect(topic.statAccuracy).toHaveText('100%');
    });

    test('неправильна відповідь: червоний фідбек, серія скидається', async ({ topic }) => {
        await topic.answer(TOPIC, true);
        await topic.nextButton.click();
        const q = await topic.answer(TOPIC, false);

        await expect(topic.feedback).toHaveAttribute('data-result', 'wrong');
        await expect(topic.sentenceBlank).toHaveText(q.options[q.correct]); // показуємо правильний варіант
        await expect(topic.statStreak).toHaveText('0');
        await expect(topic.statAccuracy).toHaveText('50%');
    });

    test('після відповіді варіанти заблоковані (повторний клік не рахується)', async ({ topic }) => {
        const q = await topic.answer(TOPIC, true);
        for (let i = 0; i < q.options.length; i++) {
            await expect(topic.option(i)).toBeDisabled();
        }
        await expect(topic.statAccuracy).toHaveText('100%');
    });

    test('прогрес рухається з кожним питанням', async ({ topic }) => {
        const start = await topic.progress();
        expect(start.current).toBe(1);

        await topic.answer(TOPIC, true);
        await topic.nextButton.click();
        expect((await topic.progress()).current).toBe(2);
    });

    test('фільтри обмежують набір питань відповідно до даних', async ({ topic, page }) => {
        const filters: { id: string; match: Record<string, unknown> }[] =
            await page.evaluate(id => (window as any).EP.topics[id].trainer.filters, TOPIC);
        const questions: Record<string, unknown>[] =
            await page.evaluate(id => (window as any).EP.topics[id].trainer.questions, TOPIC);

        for (const f of filters) {
            const expected = questions.filter(q => Object.entries(f.match).every(([k, v]) => q[k] === v)).length;
            await topic.filter(f.id).click();
            await expect(topic.filter(f.id)).toHaveAttribute('aria-pressed', 'true');
            expect((await topic.progress()).total, `фільтр ${f.id}`).toBe(expected);
        }

        await topic.filter('all').click();
        expect((await topic.progress()).total).toBe(questions.length);
    });

    test('повна сесія: підсумок, повтор помилок і рестарт', async ({ topic }) => {
        await topic.filter('continuous').click();
        const { total } = await topic.progress();

        // Відповідаємо: непарні питання — правильно, парні — з помилкою.
        let wrong = 0;
        for (let i = 0; i < total; i++) {
            const correctly = i % 2 === 0;
            if (!correctly) wrong++;
            await topic.answer(TOPIC, correctly);
            if (i === total - 1) await expect(topic.nextButton).toContainText('Завершити');
            await topic.nextButton.click();
        }

        await expect(topic.summary).toBeVisible();
        await expect(topic.quizCard).toBeHidden();
        await expect(topic.sumCorrect).toHaveText(String(total - wrong));
        await expect(topic.sumWrong).toHaveText(String(wrong));
        await expect(topic.sumPercent).toHaveText(`${Math.round(((total - wrong) / total) * 100)}%`);

        // Повтор лише помилок.
        await expect(topic.retryMistakes).toContainText(String(wrong));
        await topic.retryMistakes.click();
        await expect(topic.quizCard).toBeVisible();
        expect(await topic.progress()).toEqual({ current: 1, total: wrong });

        // Рестарт повертає повний набір поточного фільтра.
        for (let i = 0; i < wrong; i++) {
            await topic.answer(TOPIC, true);
            await topic.nextButton.click();
        }
        await expect(topic.retryMistakes).toBeHidden(); // помилок у повторі не було
        await topic.restart.click();
        expect(await topic.progress()).toEqual({ current: 1, total });
    });
});
