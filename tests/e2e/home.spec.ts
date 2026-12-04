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

    test('groups form a short menu: all closed at first, a click opens one below it', async ({ home, page, isMobile }) => {
        await home.open();
        for (const g of groups) {
            await expect(home.groupToggle(g.id)).toHaveAttribute('aria-expanded', 'false');
            await expect(home.groupPanel(g.id)).toBeHidden();
        }
        // On a phone the whole menu fits on one screen together with the daily card.
        if (isMobile) await expect(home.groupToggle(groups[groups.length - 1].id)).toBeInViewport();

        const [first, second] = groups;
        await home.groupToggle(first.id).click();
        await expect(home.groupPanel(first.id)).toBeVisible();
        await expect(home.groupToggle(first.id)).toHaveAttribute('aria-expanded', 'true');
        const firstTopic = registry.find(t => t.group === first.id)!;
        await expect(home.topicCard(firstTopic.id)).toBeVisible();
        await expect(page).toHaveURL(new RegExp(`#group=${first.id}$`));

        // One group at a time.
        await home.groupToggle(second.id).click();
        await expect(home.groupPanel(second.id)).toBeVisible();
        await expect(home.groupPanel(first.id)).toBeHidden();
        await expect(home.groupToggle(second.id)).toBeInViewport();

        // A second click closes it.
        await home.groupToggle(second.id).click();
        await expect(home.groupPanel(second.id)).toBeHidden();
        await expect(page).not.toHaveURL(/#group=/);
    });

    test('"Back" from a topic returns to the open group', async ({ home, page }) => {
        await home.open();
        await home.openTopic('present-past');
        await expect(page).toHaveURL(/topic\.html\?id=present-past/);
        await page.goBack();
        await expect(home.groupPanel('tenses')).toBeVisible();
        await expect(home.topicCard('present-past')).toBeVisible();
    });

    test('a group shows how much of it is learnt', async ({ home, page }) => {
        await home.open();
        const total = registry.filter(t => t.group === 'tenses' && t.status === 'ready').length;
        expect(total).toBeGreaterThan(0);
        await expect(page.getByTestId('group-progress-tenses')).toContainText('🏆 засвоєно 0 з');
    });

    test('logo on a topic page leads back home', async ({ topic, home, page }) => {
        await topic.open('perfect-tenses');
        await page.getByTestId('home-link').click();
        await expect(home.topicList).toBeVisible();
    });
});
