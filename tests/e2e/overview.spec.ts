import { test, expect } from '../fixtures';
import { topics } from '../helpers/data';

const TOPIC = 'conditionals';
const data = topics[TOPIC].overview;

test.describe('Overview tab (Conditionals map)', () => {
    test.beforeEach(async ({ topic }) => {
        await topic.open(TOPIC);
    });

    test('starts with every card closed and a hint how to open one', async ({ topic, page }) => {
        await expect(topic.section('overview')).toBeVisible();
        await expect(page.getByTestId('overview-hint')).toBeVisible();
        await expect(topic.overviewDetail).toBeHidden();
        await expect(page.locator('[data-testid^="overview-item-"][aria-expanded="true"]')).toHaveCount(0);
    });

    test('every type sits in its column', async ({ topic }) => {
        for (const item of data.items) {
            await expect(topic.overviewColumn(item.column).getByTestId(`overview-item-${item.id}`)).toBeVisible();
        }
    });

    test('opening a type shows its formula, meaning and time flow', async ({ topic }) => {
        for (const item of data.items) {
            await topic.overviewItem(item.id).click();

            await expect(topic.overviewBadge).toHaveText(item.name);
            await expect(topic.overviewItem(item.id)).toHaveAttribute('aria-expanded', 'true');
            await expect(topic.overviewEssence).toHaveText(item.essence);
            for (const part of item.formula) {
                await expect(topic.overviewFormula).toContainText(part.value);
            }
            for (const step of item.flow) {
                await expect(topic.overviewItem(item.id)).toContainText(step.value);
            }
        }
    });

    test('the detail opens below the card and the card stays on screen', async ({ topic, page, isMobile }) => {
        const card = topic.overviewItem('zero');
        await card.click();
        await expect(topic.overviewBadge).toHaveText('Zero Conditional');
        await expect(card).toBeInViewport();

        // Measured in one frame: the page may still be scrolling smoothly.
        const gap = await page.evaluate(() => {
            const card = document.querySelector('[data-testid="overview-item-zero"]')!.getBoundingClientRect();
            const detail = document.querySelector('[data-testid="overview-detail"]')!.getBoundingClientRect();
            return detail.top - card.bottom;
        });
        expect(gap, 'detail is below the card').toBeGreaterThanOrEqual(0);
        if (isMobile) {
            // One column: the detail is the very next thing after the card, not at the end of the list.
            expect(await topic.overviewDetail.evaluate(el => el.previousElementSibling?.getAttribute('data-testid'))).toBe('overview-item-zero');
        }
        await expect(topic.overviewDetail).toBeInViewport();
    });

    test('a second click on the card closes the detail', async ({ topic }) => {
        await topic.overviewItem('first').click();
        await expect(topic.overviewDetail).toBeVisible();
        await topic.overviewItem('first').click();
        await expect(topic.overviewDetail).toBeHidden();
        await expect(topic.overviewItem('first')).toHaveAttribute('aria-expanded', 'false');
    });

    test('"Згорнути" closes the detail and brings the card back into view', async ({ topic, page }) => {
        const card = topic.overviewItem('zero');
        await card.click();
        const close = page.getByTestId('overview-close');
        await close.scrollIntoViewIfNeeded();
        await close.click();
        await expect(topic.overviewDetail).toBeHidden();
        await expect(card).toBeInViewport();
        await expect(card).toBeFocused();
    });

    test('only one type is open at a time', async ({ topic, page }) => {
        await topic.overviewItem('zero').click();
        await topic.overviewItem('third').click();
        await expect(page.locator('[data-testid^="overview-item-"][aria-expanded="true"]')).toHaveCount(1);
        await expect(topic.overviewBadge).toHaveText(data.items.find((i: any) => i.id === 'third').name);
    });
});

test.describe('Intro text', () => {
    test('the Present & Past intro is split into separate blocks', async ({ topic, page }) => {
        await topic.open('present-past');
        const blocks = page.getByTestId('intro-text').locator(':scope > p');
        await expect(blocks).toHaveCount(3);
        await expect(blocks.nth(0)).toContainText('Simple');
        await expect(blocks.nth(1)).toContainText('Continuous');
    });
});
