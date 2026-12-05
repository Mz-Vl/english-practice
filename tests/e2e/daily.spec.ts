import { test, expect } from '../fixtures';
import { readyTopics, topics } from '../helpers/data';

const DAILY_SIZE = 12;
const GOAL = 10;
// A fixed "now" keeps due dates and streaks deterministic. Only Date is faked: timers run normally.
const NOW = new Date('2026-05-10T10:00:00');
const day = (offset: number) => {
    const d = new Date(NOW);
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(NOW);
});

test.describe('Daily mix', () => {
    test('a fresh start mixes new questions from different topics', async ({ daily, topic }) => {
        await daily.open();

        await expect(daily.today).toHaveText(`0 / ${GOAL}`);
        await expect(daily.streak).toHaveText('0 днів');
        await expect(daily.due).toHaveText('0');
        await expect(topic.quizProgress).toHaveText(`Питання 1 з ${DAILY_SIZE}`);

        // One question per topic until the portion is full (topics started least come first).
        const expected = readyTopics.slice(0, DAILY_SIZE).map(t => t.id);
        const seen: string[] = [];
        for (let i = 0; i < expected.length; i++) {
            const current = await topic.currentQuestion();
            // Before answering: only the topic, the question's category could give the answer away.
            await expect(topic.quizCategory).toHaveText(topics[current.topicId].title);
            const q = await topic.answer(true);
            seen.push(q.topicId);
            await expect(topic.quizCategory).toHaveText(`${topics[q.topicId].title} · ${q.category}`);
            await topic.nextButton.click();
        }
        expect(seen).toEqual(expected);
    });

    test('the first question is visible without scrolling', async ({ daily, topic }) => {
        await daily.open();
        await expect(daily.today).toBeVisible();
        // The stats are one compact card, so on a phone the sentence and most options fit on the first screen.
        await expect(topic.quizSentence).toBeInViewport({ ratio: 1 });
        await expect(topic.option(2)).toBeInViewport({ ratio: 1 });
    });

    test('answers are saved and survive a reload', async ({ daily, topic, page }) => {
        await daily.open();
        const right = await topic.answer(true);
        await topic.nextButton.click();
        const wrong = await topic.answer(false);

        await expect(daily.today).toHaveText(`2 / ${GOAL}`);
        await expect(daily.learning).toContainText('2');

        const state = await daily.storedProgress();
        expect(state.cards[`${right.topicId}:${right.id}`]).toMatchObject({ box: 1, due: day(1) });
        expect(state.cards[`${wrong.topicId}:${wrong.id}`]).toMatchObject({ box: 0, due: day(1), wrong: 1 });

        await page.reload();
        await expect(daily.today).toHaveText(`2 / ${GOAL}`);
        // The running round is resumed (see session.spec.ts)...
        await expect(topic.quizProgress).toHaveText(`Питання 2 з ${DAILY_SIZE}`);
        await expect(topic.feedback).toHaveAttribute('data-result', 'wrong');

        // ...and a new round skips the answered cards: they are not due today.
        await page.evaluate(() => localStorage.removeItem('ep_session_v1:daily'));
        await page.reload();
        const first = await topic.currentQuestion();
        expect([`${right.topicId}:${right.id}`, `${wrong.topicId}:${wrong.id}`]).not.toContain(`${first.topicId}:${first.id}`);
    });

    test('a mistake comes back first the next day', async ({ daily, topic, page }) => {
        await daily.open();
        const wrong = await topic.answer(false);

        await page.clock.setFixedTime(new Date(NOW.getTime() + 24 * 3600 * 1000));
        await page.reload();

        await expect(daily.today).toHaveText(`0 / ${GOAL}`);
        await expect(daily.due).toHaveText('1');
        const first = await topic.currentQuestion();
        expect(`${first.topicId}:${first.id}`).toBe(`${wrong.topicId}:${wrong.id}`);
    });

    test('reaching the daily goal starts a streak; past days extend it', async ({ daily, topic, page }) => {
        await daily.open();
        await daily.seed({
            version: 1,
            cards: {},
            days: { [day(-2)]: { answered: 12, correct: 10 }, [day(-1)]: { answered: 10, correct: 7 } }
        });
        await page.reload();
        // Today's goal isn't met yet, but the streak from previous days still counts.
        await expect(daily.streak).toHaveText('2 дні');

        for (let i = 0; i < GOAL; i++) {
            await topic.answer(i % 3 !== 0);
            await topic.nextButton.click();
        }
        await expect(daily.today).toHaveText(`${GOAL} / ${GOAL}`);
        await expect(daily.streak).toHaveText('3 дні');
        await expect(daily.goalBar).toHaveAttribute('style', /width: 100%/);
    });

    test('finishing a round offers a new one', async ({ daily, topic }) => {
        await daily.open();
        for (let i = 0; i < DAILY_SIZE; i++) {
            await topic.answer(true);
            await topic.nextButton.click();
        }
        await expect(topic.summary).toBeVisible();
        await expect(topic.restart).toHaveText(/Нова порція/);

        const answered = new Set(Object.keys((await daily.storedProgress()).cards));
        await topic.restart.click();
        await expect(topic.quizProgress).toHaveText(`Питання 1 з ${DAILY_SIZE}`);
        const first = await topic.currentQuestion();
        expect(answered.has(`${first.topicId}:${first.id}`), 'the new round starts with unseen questions').toBe(false);
    });
});

test.describe('Progress backup', () => {
    test('export downloads the stored progress', async ({ daily, topic, page }) => {
        await daily.open();
        await topic.answer(true);
        await daily.openBackup();

        const [download] = await Promise.all([page.waitForEvent('download'), daily.exportButton.click()]);
        expect(download.suggestedFilename()).toBe(`english-practice-progress-${day(0)}.json`);
        const exported = JSON.parse(await (await download.createReadStream()).toArray().then(c => Buffer.concat(c).toString('utf8')));
        expect(exported).toEqual(await daily.storedProgress());
    });

    test('import replaces progress; a broken file is rejected', async ({ daily }) => {
        await daily.open();
        await daily.openBackup();

        await daily.importInput.setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') });
        await expect(daily.message).toContainText('Не вдалося імпортувати');
        await expect(daily.today).toHaveText(`0 / ${GOAL}`);

        const state = {
            version: 1,
            cards: { 'perfect-tenses:1': { box: 3, due: day(5), last: day(-2), seen: 3, correct: 3, wrong: 0 } },
            days: { [day(0)]: { answered: 4, correct: 4 } }
        };
        await daily.importInput.setInputFiles({ name: 'ok.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) });
        await expect(daily.message).toHaveText('Прогрес імпортовано.');
        await expect(daily.today).toHaveText(`4 / ${GOAL}`);
        await expect(daily.mastered).toContainText('1');
        expect(await daily.storedProgress()).toEqual(state);
    });

    test('reset clears progress only after confirmation', async ({ daily, topic, page }) => {
        await daily.open();
        await topic.answer(true);
        await expect(daily.today).toHaveText(`1 / ${GOAL}`);
        await daily.openBackup();

        page.once('dialog', d => d.dismiss());
        await daily.resetButton.click();
        await expect(daily.today).toHaveText(`1 / ${GOAL}`);

        page.once('dialog', d => d.accept());
        await daily.resetButton.click();
        await expect(daily.today).toHaveText(`0 / ${GOAL}`);
        await expect(daily.message).toHaveText('Прогрес скинуто.');
        await expect(topic.quizProgress).toHaveText(`Питання 1 з ${DAILY_SIZE}`);
    });
});

test.describe('Progress on the home page', () => {
    test('answers in a topic trainer show up on the home page', async ({ home, topic, page }) => {
        await home.open();
        await expect(page.getByTestId('daily-card-today')).toHaveText(`0 / ${GOAL}`);
        const total = topics['perfect-tenses'].trainer.questions.length;
        const progress = page.getByTestId('topic-progress-perfect-tenses');
        await expect(progress.getByTestId('progress-new')).toContainText(String(total));

        await topic.open('perfect-tenses', 'trainer');
        await topic.answer(true);
        await topic.nextButton.click();
        await topic.answer(false);

        await home.open();
        await expect(page.getByTestId('daily-card-today')).toHaveText(`2 / ${GOAL}`);
        await expect(progress.getByTestId('progress-learning')).toContainText('2');
        await expect(progress.getByTestId('progress-new')).toContainText(String(total - 2));
        // Other topics are untouched.
        for (const t of readyTopics.filter(t => t.id !== 'perfect-tenses')) {
            await expect(page.getByTestId(`topic-progress-${t.id}`).getByTestId('progress-learning')).toContainText('0');
        }

        await page.getByTestId('daily-link').click();
        await expect(page).toHaveURL(/daily\.html/);
    });
});
