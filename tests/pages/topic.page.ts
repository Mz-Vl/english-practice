import { type Page, type Locator, expect } from '@playwright/test';

export type TabId = 'timeline' | 'versus' | 'trainer';

type Question = {
    id: number;
    context: string;
    sentence: string;
    options: string[];
    correct: number;
};

/** Page Object: сторінка теми (topic.html?id=...). Працює і на десктопі, і на мобільному. */
export class TopicPage {
    // Таймлайн
    readonly timelineBadge: Locator;
    readonly timelineSvg: Locator;
    readonly tenseEssence: Locator;
    readonly tenseFormula: Locator;
    readonly cheatToggle: Locator;
    readonly cheatSheet: Locator;

    // Битва
    readonly versusTitle: Locator;

    // Тренажер
    readonly quizCard: Locator;
    readonly quizProgress: Locator;
    readonly quizContext: Locator;
    readonly quizSentence: Locator;
    readonly sentenceBlank: Locator;
    readonly feedback: Locator;
    readonly nextButton: Locator;
    readonly statStreak: Locator;
    readonly statAccuracy: Locator;
    readonly summary: Locator;
    readonly sumCorrect: Locator;
    readonly sumWrong: Locator;
    readonly sumPercent: Locator;
    readonly retryMistakes: Locator;
    readonly restart: Locator;

    readonly error: Locator;

    constructor(private readonly page: Page) {
        this.timelineBadge = page.getByTestId('timeline-badge');
        this.timelineSvg = page.getByTestId('timeline-svg');
        this.tenseEssence = page.getByTestId('tense-essence');
        this.tenseFormula = page.getByTestId('tense-formula');
        this.cheatToggle = page.getByTestId('cheat-toggle');
        this.cheatSheet = page.getByTestId('cheat-sheet');

        this.versusTitle = page.getByTestId('versus-title');

        this.quizCard = page.getByTestId('quiz-card');
        this.quizProgress = page.getByTestId('quiz-progress');
        this.quizContext = page.getByTestId('quiz-context');
        this.quizSentence = page.getByTestId('quiz-sentence');
        this.sentenceBlank = page.getByTestId('sentence-blank');
        this.feedback = page.getByTestId('quiz-feedback');
        this.nextButton = page.getByTestId('next-question');
        this.statStreak = page.getByTestId('stat-streak');
        this.statAccuracy = page.getByTestId('stat-accuracy');
        this.summary = page.getByTestId('quiz-summary');
        this.sumCorrect = page.getByTestId('sum-correct');
        this.sumWrong = page.getByTestId('sum-wrong');
        this.sumPercent = page.getByTestId('sum-percent');
        this.retryMistakes = page.getByTestId('retry-mistakes');
        this.restart = page.getByTestId('restart');

        this.error = page.getByTestId('topic-error');
    }

    async open(topicId: string, tab?: TabId) {
        await this.page.goto(`/topic.html?id=${encodeURIComponent(topicId)}${tab ? `#${tab}` : ''}`);
    }

    // ---------------------------------------------------------------- вкладки

    /** Видима кнопка вкладки: на десктопі — верхня навігація, на мобільному — нижня смуга. */
    tabButton(tab: TabId): Locator {
        return this.page.locator(`[role="tab"][data-tab="${tab}"]`).filter({ visible: true });
    }

    section(tab: TabId): Locator {
        return this.page.getByTestId(`section-${tab}`);
    }

    async openTab(tab: TabId) {
        await this.tabButton(tab).click();
        await expect(this.section(tab)).toBeVisible();
    }

    // ---------------------------------------------------------------- таймлайн

    tenseButton(id: string): Locator {
        return this.page.getByTestId(`tense-btn-${id}`);
    }

    // ---------------------------------------------------------------- битва

    versusButton(id: string): Locator {
        return this.page.getByTestId(`versus-btn-${id}`);
    }

    // ---------------------------------------------------------------- тренажер

    filter(id: string): Locator {
        return this.page.getByTestId(`filter-${id}`);
    }

    option(index: number): Locator {
        return this.page.getByTestId(`option-${index}`);
    }

    async progress(): Promise<{ current: number; total: number }> {
        const text = (await this.quizProgress.textContent()) ?? '';
        const match = text.match(/(\d+)\s*з\s*(\d+)/);
        if (!match) throw new Error(`Не вдалося розібрати прогрес: "${text}"`);
        return { current: Number(match[1]), total: Number(match[2]) };
    }

    /** Знаходить поточне питання в даних теми (питання перемішуються, тому шукаємо за ситуацією). */
    async currentQuestion(topicId: string): Promise<Question> {
        const context = (await this.quizContext.textContent()) ?? '';
        const question = await this.page.evaluate(([id, ctx]) => {
            const topic = (window as any).EP.topics[id];
            return topic.trainer.questions.find((q: any) => q.context === ctx);
        }, [topicId, context] as const);
        if (!question) throw new Error(`Питання з контекстом "${context}" не знайдено в даних`);
        return question;
    }

    /** Відповідає на поточне питання правильно або неправильно. Повертає саме питання. */
    async answer(topicId: string, correctly: boolean): Promise<Question> {
        const q = await this.currentQuestion(topicId);
        const index = correctly ? q.correct : (q.correct + 1) % q.options.length;
        await this.option(index).click();
        await expect(this.feedback).toBeVisible();
        return q;
    }
}
