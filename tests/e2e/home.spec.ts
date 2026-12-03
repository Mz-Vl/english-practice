import { test, expect } from '../fixtures';
import { registry, plannedTopics } from '../helpers/data';

test.describe('Home page', () => {
    test('lists all registry topics and opens a ready one', async ({ home, topic, page }) => {
        await home.open();

        await expect(page).toHaveTitle(/English Practice/);
        await expect(home.topicCards()).toHaveCount(registry.length);

        // Planned topics are shown but are not links.
        for (const t of plannedTopics) {
            const planned = home.topicCard(t.id);
            await expect(planned).toHaveAttribute('aria-disabled', 'true');
            await expect(planned).toContainText('Скоро');
        }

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
