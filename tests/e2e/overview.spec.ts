import { test, expect } from '../fixtures';
import { topics } from '../helpers/data';

const TOPIC = 'conditionals';
const data = topics[TOPIC].overview;

test.describe('Overview tab (Conditionals map)', () => {
    test.beforeEach(async ({ topic }) => {
        await topic.open(TOPIC);
    });

    test('opens by default with the first type selected', async ({ topic }) => {
        await expect(topic.section('overview')).toBeVisible();
        await expect(topic.overviewBadge).toHaveText(data.items[0].name);
        await expect(topic.overviewItem(data.items[0].id)).toHaveAttribute('aria-pressed', 'true');
    });

    test('every type sits in its column', async ({ topic }) => {
        for (const item of data.items) {
            await expect(topic.overviewColumn(item.column).getByTestId(`overview-item-${item.id}`)).toBeVisible();
        }
    });

    test('selecting a type shows its formula, meaning and time flow', async ({ topic }) => {
        for (const item of data.items) {
            await topic.overviewItem(item.id).click();

            await expect(topic.overviewBadge).toHaveText(item.name);
            await expect(topic.overviewItem(item.id)).toHaveAttribute('aria-pressed', 'true');
            await expect(topic.overviewEssence).toHaveText(item.essence);
            for (const part of item.formula) {
                await expect(topic.overviewFormula).toContainText(part.value);
            }
            for (const step of item.flow) {
                await expect(topic.overviewItem(item.id)).toContainText(step.value);
            }
        }
    });

    test('the detail card scrolls into view after picking a type', async ({ topic, page }) => {
        // The first card is the farthest from the detail card, on every layout.
        await page.evaluate(() => window.scrollTo(0, 0));
        await topic.overviewItem('zero').click();
        await expect(topic.overviewBadge).toHaveText('Zero Conditional');

        const detailTop = () => page.getByTestId('overview-detail').evaluate(el => {
            const top = el.getBoundingClientRect().top;
            return top >= 0 && top < window.innerHeight / 2;
        });
        await expect.poll(detailTop, { message: 'detail card top is in the upper half of the viewport' }).toBe(true);
    });

    test('only one type is selected at a time', async ({ topic, page }) => {
        await topic.overviewItem('third').click();
        await expect(page.locator('[data-testid^="overview-item-"][aria-pressed="true"]')).toHaveCount(1);
    });
});
