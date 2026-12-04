import { test, expect } from '../fixtures';
import { topics } from '../helpers/data';

const TOPIC = 'vocab-qa';
const entries: any[] = topics[TOPIC].words.entries;
const word = entries.find(e => e.en === 'tackle');

test.describe('My vocabulary: word list', () => {
    test.beforeEach(async ({ topic }) => {
        await topic.open(TOPIC, 'words');
    });

    test('lists every word with its translation, closed by default', async ({ page }) => {
        await expect(page.getByTestId('words-list').locator('li')).toHaveCount(entries.length);
        const item = page.getByTestId(`word-${word.n}`);
        await expect(item).toContainText(word.en);
        await expect(item).toContainText(word.ua);
        await expect(item.getByTestId('word-detail')).toBeHidden();
        await expect(item.getByTestId('word-status')).toHaveText('нове');
    });

    test('a click opens the explanation and example under the word, a second click closes it', async ({ page }) => {
        const item = page.getByTestId(`word-${word.n}`);
        const button = item.getByRole('button');
        await button.click();
        const detail = item.getByTestId('word-detail');
        await expect(detail).toBeVisible();
        await expect(detail).toContainText(word.note);
        await expect(detail).toContainText(word.exUa);
        await expect(detail.locator('b')).toHaveText('tackle');
        await expect(button).toHaveAttribute('aria-expanded', 'true');

        await button.click();
        await expect(detail).toBeHidden();
    });

    test('search finds words in English and in Ukrainian', async ({ page }) => {
        const search = page.getByTestId('words-search');
        const visible = page.getByTestId('words-list').locator('li:visible');

        await search.fill('TACKLE');
        await expect(visible).toHaveCount(1);
        await expect(visible.first()).toContainText('tackle');

        await search.fill('перешкода');
        await expect(visible.first()).toContainText('roadblock');

        await search.fill('zzzz');
        await expect(visible).toHaveCount(0);
        await expect(page.getByTestId('words-empty')).toBeVisible();
    });

    test('answering in the trainer updates the word status', async ({ topic, page }) => {
        await topic.openTab('trainer');
        const q = await topic.answer(true);
        await topic.openTab('words');
        await expect(page.getByTestId(`word-${q.id}`).getByTestId('word-status')).toHaveText('вчу');
    });
});

test.describe('My vocabulary: practice', () => {
    test('the trainer shows the meaning only after answering', async ({ topic }) => {
        await topic.open(TOPIC, 'trainer');
        await expect(topic.quizCategory).toBeEmpty();
        const q = await topic.answer(true);
        const entry = entries.find(e => e.n === q.id);
        await expect(topic.quizCategory).toHaveText(`${entry.en} — ${entry.ua}`);
    });

    test('vocabulary topics are on the home page in their own group', async ({ home, page }) => {
        await home.open();
        await home.openGroup('my-words');
        for (const id of ['vocab-qa', 'vocab-career', 'vocab-society', 'vocab-life', 'vocab-linkers']) {
            await expect(page.getByTestId(`topic-card-${id}`)).toBeVisible();
        }
    });
});
