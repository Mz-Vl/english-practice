import { test, expect } from '../fixtures';

test.describe('Головна сторінка', () => {
    test('показує всі теми з реєстру та відкриває готову тему', async ({ home, topic, page }) => {
        await home.open();

        await expect(page).toHaveTitle(/English Practice/);
        await expect(home.topicCards()).toHaveCount(2);

        // Запланована тема показується, але не є посиланням.
        const planned = home.topicCard('conditionals');
        await expect(planned).toHaveAttribute('aria-disabled', 'true');
        await expect(planned).toContainText('Скоро');

        await home.openTopic('perfect-tenses');
        await expect(page).toHaveURL(/topic\.html\?id=perfect-tenses/);
        await expect(topic.timelineBadge).toHaveText('Present Perfect');
    });

    test('логотип на сторінці теми веде на головну', async ({ topic, home, page }) => {
        await topic.open('perfect-tenses');
        await page.getByTestId('home-link').click();
        await expect(home.topicList).toBeVisible();
    });
});
