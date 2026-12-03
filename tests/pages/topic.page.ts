import { type Page, type Locator, expect } from '@playwright/test';

export type TabId = 'timeline' | 'overview' | 'versus' | 'trainer';

type Question = {
    id: number;
    context: string;
    sentence: string;
    options: string[];
    correct: number;
};

/** Page Object: topic page (topic.html?id=...). Works on both desktop and mobile layouts. */
export class TopicPage {
    // Timeline
    readonly timelineBadge: Locator;
    readonly timelineSvg: Locator;
    readonly tenseEssence: Locator;
    readonly tenseFormula: Locator;
    readonly cheatToggle: Locator;
    readonly cheatSheet: Locator;
    readonly timelineSteps: Locator;
    readonly replayButton: Locator;

    // Overview
    readonly overviewBadge: Locator;
    readonly overviewEssence: Locator;
    readonly overviewFormula: Locator;

    // Versus
    readonly versusTitle: Locator;

    // Trainer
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
        this.timelineSteps = page.getByTestId('timeline-steps').locator('[data-step]');
        this.replayButton = page.getByRole('button', { name: /Повторити анімацію/ });

        this.overviewBadge = page.getByTestId('overview-badge');
        this.overviewEssence = page.getByTestId('overview-essence');
        this.overviewFormula = page.getByTestId('overview-formula');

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

    // ---------------------------------------------------------------- tabs

    /** The visible tab button: top navigation on desktop, the strip below the header on mobile. */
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

    // ---------------------------------------------------------------- timeline

    tenseButton(id: string): Locator {
        return this.page.getByTestId(`tense-btn-${id}`);
    }

    /** Animation step states, e.g. ['done', 'active', 'pending']. */
    async stepStates(): Promise<string[]> {
        return this.timelineSteps.evaluateAll(els => els.map(e => (e as HTMLElement).dataset.state ?? ''));
    }

    // ---------------------------------------------------------------- overview

    overviewItem(id: string): Locator {
        return this.page.getByTestId(`overview-item-${id}`);
    }

    overviewColumn(id: string): Locator {
        return this.page.getByTestId(`overview-column-${id}`);
    }

    // ---------------------------------------------------------------- versus

    versusButton(id: string): Locator {
        return this.page.getByTestId(`versus-btn-${id}`);
    }

    // ---------------------------------------------------------------- trainer

    filter(id: string): Locator {
        return this.page.getByTestId(`filter-${id}`);
    }

    option(index: number): Locator {
        return this.page.getByTestId(`option-${index}`);
    }

    async progress(): Promise<{ current: number; total: number }> {
        const text = (await this.quizProgress.textContent()) ?? '';
        const match = text.match(/(\d+)\s*з\s*(\d+)/);
        if (!match) throw new Error(`Cannot parse progress: "${text}"`);
        return { current: Number(match[1]), total: Number(match[2]) };
    }

    /**
     * The current question from the topic data. The quiz card carries its topic and question id
     * (questions are shuffled, and the daily mix mixes topics).
     */
    async currentQuestion(): Promise<Question & { topicId: string }> {
        const topicId = (await this.quizCard.getAttribute('data-topic')) ?? '';
        const qid = Number(await this.quizCard.getAttribute('data-qid'));
        const question = await this.page.evaluate(([id, qid]) => {
            const topic = (window as any).EP.topics[id];
            return topic && topic.trainer.questions.find((q: any) => q.id === qid);
        }, [topicId, qid] as const);
        if (!question) throw new Error(`Question ${topicId}:${qid} not found in topic data`);
        return { ...question, topicId };
    }

    /** Answers the current question correctly or incorrectly. Returns the question. */
    async answer(correctly: boolean): Promise<Question & { topicId: string }> {
        const q = await this.currentQuestion();
        const index = correctly ? q.correct : (q.correct + 1) % q.options.length;
        await this.option(index).click();
        await expect(this.feedback).toBeVisible();
        return q;
    }
}
