import { type Page, type Locator } from '@playwright/test';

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
        return this.topicList.locator('[data-testid^="topic-group-"]:not([data-testid="topic-group-count"])');
    }

    topicGroup(id: string): Locator {
        return this.page.getByTestId(`topic-group-${id}`);
    }

    async openTopic(id: string) {
        await this.topicCard(id).click();
    }
}
