import { type Page, type Locator, expect } from '@playwright/test';

/** Page Object: home page with the list of topics. */
export class HomePage {
    readonly topicList: Locator;
    readonly themeToggle: Locator;

    constructor(private readonly page: Page) {
        this.topicList = page.getByTestId('topic-list');
        this.themeToggle = page.getByTestId('theme-toggle');
    }

    async open() {
        await this.page.goto('/');
    }

    topicCards(): Locator {
        return this.topicList.locator('[data-testid^="topic-card-"]');
    }

    topicCard(id: string): Locator {
        return this.page.getByTestId(`topic-card-${id}`);
    }

    topicGroups(): Locator {
        return this.topicList.locator('section[data-group]');
    }

    topicGroup(id: string): Locator {
        return this.page.getByTestId(`topic-group-${id}`);
    }

    groupToggle(id: string): Locator {
        return this.page.getByTestId(`group-toggle-${id}`);
    }

    groupPanel(id: string): Locator {
        return this.page.getByTestId(`group-panel-${id}`);
    }

    /** Opens a group of the menu (no-op when it is already open). */
    async openGroup(id: string) {
        const toggle = this.groupToggle(id);
        if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
        await expect(this.groupPanel(id)).toBeVisible();
    }

    /** Opens the group that holds the topic, then the topic itself. */
    async openTopic(id: string) {
        const group = await this.topicList.locator('section[data-group]')
            .filter({ has: this.page.getByTestId(`topic-card-${id}`) })
            .getAttribute('data-group');
        await this.openGroup(group!);
        await this.topicCard(id).click();
    }
}
