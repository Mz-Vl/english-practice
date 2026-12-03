import { type Page, type Locator } from '@playwright/test';

/** Page Object: daily mix page (daily.html). The quiz itself reuses the trainer test ids (see TopicPage). */
export class DailyPage {
    readonly today: Locator;
    readonly goalBar: Locator;
    readonly streak: Locator;
    readonly due: Locator;
    readonly mastered: Locator;
    readonly learning: Locator;
    readonly empty: Locator;

    readonly backup: Locator;
    readonly exportButton: Locator;
    readonly importInput: Locator;
    readonly resetButton: Locator;
    readonly message: Locator;

    constructor(private readonly page: Page) {
        this.today = page.getByTestId('daily-today');
        this.goalBar = page.getByTestId('daily-goal-bar');
        this.streak = page.getByTestId('daily-streak');
        this.due = page.getByTestId('daily-due');
        this.mastered = page.getByTestId('daily-mastered');
        this.learning = page.getByTestId('daily-learning');
        this.empty = page.getByTestId('daily-empty');

        this.backup = page.getByTestId('daily-backup');
        this.exportButton = page.getByTestId('progress-export');
        this.importInput = page.getByTestId('progress-import');
        this.resetButton = page.getByTestId('progress-reset');
        this.message = page.getByTestId('progress-message');
    }

    async open() {
        await this.page.goto('/daily.html');
    }

    async openBackup() {
        await this.backup.locator('summary').click();
    }

    /** Replaces the stored progress (call after open(), then reload). */
    async seed(state: unknown) {
        await this.page.evaluate(s => localStorage.setItem('ep_progress_v1', JSON.stringify(s)), state);
    }

    async storedProgress(): Promise<any> {
        return this.page.evaluate(() => JSON.parse(localStorage.getItem('ep_progress_v1') || 'null'));
    }
}
