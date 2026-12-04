import { type Page, type Locator, expect } from '@playwright/test';

export type TabId = 'timeline' | 'overview' | 'versus' | 'trainer' | 'write' | 'words';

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
    readonly overviewDetail: Locator;
    readonly overviewEssence: Locator;
    readonly overviewFormula: Locator;

    readonly introVisual: Locator;
    readonly overviewVisual: Locator;

    // Versus
    readonly versusTitle: Locator;
    readonly versusVisual: Locator;

    // Trainer
    readonly quizCard: Locator;
    readonly quizCategory: Locator;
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

    // Write it yourself
    readonly writeCard: Locator;
    readonly writeCategory: Locator;
    readonly writeProgress: Locator;
    readonly writeSentence: Locator;
    readonly writeActive: Locator;
    readonly writeInput: Locator;
    readonly writeCheck: Locator;
    readonly writeHintButton: Locator;
    readonly writeHint: Locator;
    readonly writeFeedback: Locator;
    readonly writeYours: Locator;
    readonly writeAnswer: Locator;
    readonly writeAlso: Locator;
    readonly writeNext: Locator;
    readonly writeScore: Locator;
    readonly writeSummary: Locator;
    readonly writeSumCorrect: Locator;
    readonly writeSumWrong: Locator;
    readonly writeRetry: Locator;
    readonly writeRestart: Locator;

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
        this.overviewDetail = page.getByTestId('overview-detail');
        this.overviewEssence = page.getByTestId('overview-essence');
        this.overviewFormula = page.getByTestId('overview-formula');

        this.versusTitle = page.getByTestId('versus-title');

        this.quizCard = page.getByTestId('quiz-card');
        this.quizCategory = page.getByTestId('quiz-category');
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

        this.writeCard = page.getByTestId('write-card');
        this.writeCategory = page.getByTestId('write-category');
        this.writeProgress = page.getByTestId('write-progress');
        this.writeSentence = page.getByTestId('write-sentence');
        this.writeActive = page.getByTestId('write-active');
        this.writeInput = page.getByTestId('write-input');
        this.writeCheck = page.getByTestId('write-check');
        this.writeHintButton = page.getByTestId('write-hint-btn');
        this.writeHint = page.getByTestId('write-hint');
        this.writeFeedback = page.getByTestId('write-feedback');
        this.writeYours = page.getByTestId('write-yours');
        this.writeAnswer = page.getByTestId('write-answer');
        this.writeAlso = page.getByTestId('write-also');
        this.writeNext = page.getByTestId('write-next');
        this.writeScore = page.getByTestId('write-score');
        this.writeSummary = page.getByTestId('write-summary');
        this.writeSumCorrect = page.getByTestId('write-sum-correct');
        this.writeSumWrong = page.getByTestId('write-sum-wrong');
        this.writeRetry = page.getByTestId('write-retry');
        this.writeRestart = page.getByTestId('write-restart');

        this.introVisual = page.getByTestId('overview-intro-visual');
        this.overviewVisual = page.getByTestId('overview-visual');
        this.versusVisual = page.getByTestId('versus-visual');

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

    // ---------------------------------------------------------------- memory visuals

    /** Words of a transform visual as they are shown now. */
    async transformWords(figure: Locator): Promise<string[]> {
        return figure.getByTestId('visual-transform-row').locator('span').allTextContents();
    }

    /** Where the scale marker stands now, in % of the track. */
    async markerLeft(figure: Locator): Promise<number> {
        return figure.locator('[data-ref="marker"]').evaluate(el => parseFloat((el as HTMLElement).style.left));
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

    // ---------------------------------------------------------------- write it yourself

    /** The current "write" task from the topic data (the card carries its topic and task id). */
    async currentTask(): Promise<WriteTask> {
        const topicId = (await this.writeCard.getAttribute('data-topic')) ?? '';
        const id = (await this.writeCard.getAttribute('data-qid')) ?? '';
        const task = await this.page.evaluate(([topicId, id]) =>
            (window as any).EP.topics[topicId].write.tasks.find((t: any) => t.id === id), [topicId, id] as const);
        if (!task) throw new Error(`Write task ${topicId}:${id} not found in topic data`);
        return task;
    }

    /** Types an answer and submits it with Enter (or the button). */
    async typeAnswer(text: string, { submitWith = 'enter' }: { submitWith?: 'enter' | 'button' } = {}) {
        await this.writeInput.fill(text);
        if (submitWith === 'enter') await this.writeInput.press('Enter');
        else await this.writeCheck.click();
        await expect(this.writeFeedback).toBeVisible();
    }

    /** Answers the current task correctly or with a deliberately wrong answer. Returns the task. */
    async write(correctly: boolean): Promise<WriteTask> {
        const task = await this.currentTask();
        await this.typeAnswer(correctly ? task.answers[0] : 'definitely wrong');
        return task;
    }
}

export type WriteTask = {
    id: string;
    sentence: string;
    active?: string;
    verb?: string;
    answers: string[];
    hint: string;
    explanation: string;
};
