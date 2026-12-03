import { test, expect } from '../fixtures';

test.describe('Home page', () => {
    test('lists all registry topics and opens a ready one', async ({ home, topic, page }) => {
        await home.open();

        await expect(page).toHaveTitle(/English Practice/);
        await expect(home.topicCards()).toHaveCount(2);

        // A planned topic is shown but is not a link.
        const planned = home.topicCard('conditionals');
        await expect(planned).toHaveAttribute('aria-disabled', 'true');
        await expect(planned).toContainText('Скоро');

        await home.openTopic('perfect-tenses');
        await expect(page).toHaveURL(/topic\.html\?id=perfect-tenses/);
        await expect(topic.timelineBadge).toHaveText('Present Perfect');
    });

    test('logo on a topic page leads back home', async ({ topic, home, page }) => {
        await topic.open('perfect-tenses');
        await page.getByTestId('home-link').click();
        await expect(home.topicList).toBeVisible();
    });
});
