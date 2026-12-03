import { test, expect } from '../fixtures';
import { registry, groups, plannedTopics } from '../helpers/data';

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

    test('topics are grouped into sections in the configured order', async ({ home }) => {
        await home.open();

        const ids = await home.topicGroups().evaluateAll(els => els.map(el => el.getAttribute('data-testid')));
        expect(ids).toEqual(groups.map(g => `topic-group-${g.id}`));

        for (const g of groups) {
            const section = home.topicGroup(g.id);
            await expect(section.getByRole('heading', { level: 3 })).toContainText(g.title);
            const expected = registry.filter(t => t.group === g.id).map(t => `topic-card-${t.id}`);
            const actual = await section.locator('[data-testid^="topic-card-"]').evaluateAll(
                els => els.map(el => el.getAttribute('data-testid')));
            // Related topics sit together, in registry order.
            expect(actual, `cards of group ${g.id}`).toEqual(expected);
        }
    });

    test('logo on a topic page leads back home', async ({ topic, home, page }) => {
        await topic.open('perfect-tenses');
        await page.getByTestId('home-link').click();
        await expect(home.topicList).toBeVisible();
    });
});
