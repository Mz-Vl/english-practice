/**
 * "Write it yourself" module: the learner types the missing part instead of choosing it.
 * Producing a form is harder than recognising it, and closer to real speech.
 *
 * Data (topic.write):
 *   tabLabel?, mobileLabel?
 *   intro?: { label, html }
 *   tasks: [{ id (string, e.g. 'w1' — must not clash with trainer ids: both share the progress store),
 *             category, context, sentence (with ___), translation,
 *             verb?    — shown after the blank, e.g. 'build' → "___ (build)"
 *             active?  — an active sentence to transform
 *             answers[] — accepted answers, the first one is shown as the model answer
 *             hint, explanation }]
 *
 * Checking is forgiving about case, extra spaces, final punctuation, curly apostrophes
 * and contractions (hasn't = has not), but not about grammar: "was build" is wrong.
 *
 * Context (3rd render argument): onAnswer(task, ok) — progress tracking.
 */
(function (EP) {
    'use strict';

    const esc = EP.util.escape;

    // ---------------------------------------------------------------
    // Pure helpers (unit-tested in Node)
    // ---------------------------------------------------------------
    function normalize(text) {
        return String(text)
            .toLowerCase()
            // Every apostrophe-like character a keyboard may produce, and spaces typed around it.
            .replace(/[‘’‛ʼʹʻˈ′`´＇]/g, "'")
            .replace(/\s*'\s*(t|s|m|re|ve|ll|d)\b/g, "'$1")
            // Negations typed without the apostrophe: dont, didnt, isnt…
            .replace(/\b(do|does|did|is|are|was|were|has|have|had|could|should|would|must|need)nt\b/g, "$1n't")
            .replace(/\bcant\b/g, "can't")
            .replace(/\bwon't\b/g, 'will not')
            .replace(/\bshan't\b/g, 'shall not')
            .replace(/\bcan't\b/g, 'can not')
            .replace(/\bcannot\b/g, 'can not')
            .replace(/n't\b/g, ' not')
            .replace(/'m\b/g, ' am')
            .replace(/'re\b/g, ' are')
            .replace(/'ve\b/g, ' have')
            .replace(/'ll\b/g, ' will')
            .replace(/[.,!?;:"«»()]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    /** Returns { ok, answer } — answer is the accepted answer closest to the input. */
    function check(input, answers) {
        const given = normalize(input);
        const exact = answers.find(a => normalize(a) === given);
        if (exact) return { ok: true, answer: exact };
        const words = given.split(' ');
        let best = answers[0], bestScore = -1;
        answers.forEach(a => {
            const score = lcs(words, normalize(a).split(' ')).length;
            if (score > bestScore) { best = a; bestScore = score; }
        });
        return { ok: false, answer: best };
    }

    /** Longest common subsequence of two word lists: returns the indexes in `a` that are part of it. */
    function lcs(a, b) {
        const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
        for (let i = a.length - 1; i >= 0; i--) {
            for (let j = b.length - 1; j >= 0; j--) {
                dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
            }
        }
        const keep = [];
        for (let i = 0, j = 0; i < a.length && j < b.length;) {
            if (a[i] === b[j]) { keep.push(i); i++; j++; }
            else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
            else j++;
        }
        return keep;
    }

    /** Marks each typed word as right (part of the model answer, in order) or wrong. */
    function markWords(input, answer) {
        const words = normalize(input).split(' ').filter(Boolean);
        const keep = new Set(lcs(words, normalize(answer).split(' ')));
        return words.map((word, i) => ({ word, ok: keep.has(i) }));
    }

    // ---------------------------------------------------------------
    // UI
    // ---------------------------------------------------------------
    const FB_BASE = 'mt-6 p-4 sm:p-5 rounded-2xl border animate-pop';
    const FB_OK = `${FB_BASE} bg-emerald-50 border-emerald-200 text-emerald-950 dark:bg-emerald-950/40 dark:border-emerald-800/60 dark:text-emerald-100`;
    const FB_BAD = `${FB_BASE} bg-rose-50 border-rose-200 text-rose-950 dark:bg-rose-950/40 dark:border-rose-800/60 dark:text-rose-100`;
    const WORD_OK = 'px-1 rounded bg-emerald-200/70 dark:bg-emerald-800/60';
    const WORD_BAD = 'px-1 rounded bg-rose-200/80 dark:bg-rose-800/60 line-through decoration-2';

    function sentenceHtml(task, filled) {
        const [before, after] = task.sentence.split('___');
        const blank = filled == null
            ? '<span data-testid="write-blank" class="inline-block min-w-[5rem] border-b-2 border-dashed border-indigo-500 text-indigo-500 text-center">…</span>'
            : `<span class="text-emerald-600 dark:text-emerald-400 underline decoration-2 underline-offset-4">${esc(filled)}</span>`;
        const verb = task.verb && filled == null
            ? ` <span class="text-base font-semibold text-indigo-600 dark:text-indigo-400">(${esc(task.verb)})</span>`
            : '';
        return `${esc(before)}${blank}${verb}${esc(after)}`;
    }

    function template(data) {
        return `
            ${data.intro ? `
            <div class="bg-gradient-to-r from-indigo-50 via-violet-50 to-purple-50 dark:from-indigo-950/50 dark:via-violet-950/40 dark:to-slate-900 border border-indigo-100 dark:border-indigo-900/50 rounded-2xl p-4 sm:p-5 space-y-1">
                <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">${esc(data.intro.label)}</div>
                <div data-testid="write-intro-text" class="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed space-y-2">${EP.util.blocks(data.intro.html)}</div>
            </div>` : ''}

            <div data-ref="card" data-testid="write-card" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-8 shadow-sm max-w-3xl mx-auto">
                <div class="flex items-center justify-between text-xs font-semibold text-slate-400 mb-2">
                    <span data-ref="progressText" data-testid="write-progress"></span>
                    <span class="flex items-center gap-3">
                        <span data-ref="category" data-testid="write-category" class="text-indigo-600 dark:text-indigo-400"></span>
                        <span class="text-emerald-600 dark:text-emerald-400">✓ <span data-ref="score" data-testid="write-score">0</span></span>
                    </span>
                </div>
                <div class="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-6">
                    <div data-ref="progressBar" class="h-full bg-indigo-600 transition-all duration-300 rounded-full" style="width: 5%"></div>
                </div>

                <div class="mb-4 inline-flex items-start gap-2.5 px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    <span class="text-base leading-none">🎬</span>
                    <div><span class="font-bold text-slate-800 dark:text-slate-200">Ситуація: </span><span data-ref="context" data-testid="write-context"></span></div>
                </div>

                <div data-ref="active" data-testid="write-active" class="hidden mb-3 text-sm text-slate-600 dark:text-slate-300">
                    <span class="font-bold text-slate-800 dark:text-slate-200">Перетвори:</span> <span data-ref="activeText" class="italic"></span>
                </div>

                <div class="my-5">
                    <p data-ref="sentence" data-testid="write-sentence" class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-relaxed"></p>
                    <p data-ref="translation" class="text-sm text-slate-500 dark:text-slate-400 mt-1.5"></p>
                </div>

                <form data-ref="form" class="flex flex-col sm:flex-row gap-2.5" autocomplete="off">
                    <input data-ref="input" data-testid="write-input" type="text" inputmode="text" autocapitalize="off" autocorrect="off" spellcheck="false"
                        aria-label="Твоя відповідь" placeholder="Впиши пропущене…"
                        class="flex-1 px-4 py-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-lg font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:border-indigo-500 disabled:opacity-70">
                    <div class="flex gap-2">
                        <button type="submit" data-ref="checkBtn" data-testid="write-check"
                            class="flex-1 sm:flex-none px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-colors shadow-sm disabled:opacity-50">Перевірити</button>
                        <button type="button" data-action="hint" data-ref="hintBtn" data-testid="write-hint-btn"
                            class="px-4 py-3 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/50 font-bold text-sm disabled:opacity-50">💡 Підказка</button>
                    </div>
                </form>
                <p data-ref="hint" data-testid="write-hint" class="hidden mt-3 text-sm text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-800/50 rounded-xl px-3.5 py-2.5"></p>

                <div data-ref="feedback" data-testid="write-feedback" class="hidden ${FB_BASE}">
                    <div data-ref="fbTitle" data-testid="write-feedback-title" class="font-bold text-base"></div>
                    <div data-ref="fbYours" data-testid="write-yours" class="mt-2 text-sm"></div>
                    <div class="mt-2 text-sm"><span class="font-bold">Правильно:</span> <span data-ref="fbAnswer" data-testid="write-answer" class="font-mono font-bold"></span></div>
                    <div data-ref="fbAlso" data-testid="write-also" class="mt-1 text-xs opacity-80"></div>
                    <p data-ref="fbExplanation" class="mt-2.5 text-sm leading-relaxed"></p>
                    <div class="mt-4 pt-3 border-t border-black/10 dark:border-white/10 flex justify-end">
                        <button type="button" data-action="next" data-ref="nextBtn" data-testid="write-next"
                            class="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-sm hover:opacity-90 transition-opacity shadow-sm">Далі →</button>
                    </div>
                </div>
            </div>

            <div data-ref="summary" data-testid="write-summary" class="hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-sm max-w-2xl mx-auto text-center space-y-6 animate-pop">
                <div class="w-16 h-16 mx-auto rounded-2xl bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-3xl">✍️</div>
                <div>
                    <h3 class="text-2xl font-extrabold text-slate-900 dark:text-white">Усі завдання виконано!</h3>
                    <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">Написати самому складніше, ніж обрати, — саме так форма і запам'ятовується.</p>
                </div>
                <div class="grid grid-cols-2 gap-3 max-w-xs mx-auto">
                    <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70">
                        <div data-ref="sumCorrect" data-testid="write-sum-correct" class="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">0</div>
                        <div class="text-xs text-slate-500 mt-0.5">Правильно</div>
                    </div>
                    <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70">
                        <div data-ref="sumWrong" data-testid="write-sum-wrong" class="text-2xl font-extrabold text-rose-600 dark:text-rose-400">0</div>
                        <div class="text-xs text-slate-500 mt-0.5">Помилок</div>
                    </div>
                </div>
                <div class="flex flex-wrap justify-center gap-3 pt-2">
                    <button type="button" data-action="retry" data-ref="retryBtn" data-testid="write-retry"
                        class="hidden px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm transition-colors shadow-sm">
                        🔄 Ще раз помилки (<span data-ref="mistakesCount">0</span>)
                    </button>
                    <button type="button" data-action="restart" data-testid="write-restart"
                        class="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-colors shadow-sm">Почати заново</button>
                </div>
            </div>`;
    }

    EP.registerModule('write', {
        tabLabel: '✍️ Написати самому',
        badge: data => data.tasks.length,

        // Exposed for unit tests
        normalize, check, markWords,

        render(container, data, ctx = {}) {
            container.innerHTML = template(data);
            const ref = name => container.querySelector(`[data-ref="${name}"]`);
            const state = { queue: [], idx: 0, correct: 0, mistakes: [], answered: false, input: '', finished: false };
            // A reload resumes the running session (same day), like in the trainer.
            const sessionKey = ctx.topicId ? `${ctx.topicId}:write` : null;

            function saveSession() {
                if (!sessionKey) return;
                EP.session.save(sessionKey, {
                    queue: state.queue.map(t => t.id),
                    idx: state.idx,
                    correct: state.correct,
                    mistakes: state.mistakes.map(t => t.id),
                    input: state.answered ? state.input : null,
                    finished: state.finished
                });
            }

            /** Restores a saved session; false when there is none or it no longer matches the data. */
            function restoreSession() {
                const saved = sessionKey && EP.session.load(sessionKey);
                if (!saved || !Array.isArray(saved.queue) || saved.queue.length === 0) return false;
                const byId = new Map(data.tasks.map(t => [t.id, t]));
                const queue = saved.queue.map(id => byId.get(id));
                const mistakes = (saved.mistakes || []).map(id => byId.get(id));
                const idxOk = Number.isInteger(saved.idx) && saved.idx >= 0 && saved.idx < queue.length;
                if (!idxOk || queue.includes(undefined) || mistakes.includes(undefined)) return false;

                Object.assign(state, { queue, mistakes, idx: saved.idx, correct: saved.correct | 0 });
                if (saved.finished) {
                    showSummary();
                } else {
                    show();
                    // Repaint the checked state only: the answer was already counted and recorded.
                    if (typeof saved.input === 'string' && saved.input.trim()) paintResult(saved.input);
                }
                return true;
            }

            function start(tasks) {
                Object.assign(state, { queue: EP.util.shuffle(tasks), idx: 0, correct: 0, mistakes: [], answered: false });
                show();
                saveSession();
            }

            function show() {
                const t = state.queue[state.idx];
                state.answered = false;
                state.input = '';
                state.finished = false;
                ref('card').classList.remove('hidden');
                ref('summary').classList.add('hidden');
                ref('card').dataset.topic = ctx.topicId || '';
                ref('card').dataset.qid = t.id;
                ref('progressText').textContent = `Завдання ${state.idx + 1} з ${state.queue.length}`;
                ref('progressBar').style.width = `${Math.max(5, (state.idx / state.queue.length) * 100)}%`;
                // The category often names the answer ("avoid + -ing"): it appears with the hint or after checking.
                ref('category').textContent = '';
                ref('score').textContent = String(state.correct);
                ref('context').textContent = t.context;
                ref('active').classList.toggle('hidden', !t.active);
                ref('activeText').textContent = t.active || '';
                ref('sentence').innerHTML = sentenceHtml(t, null);
                ref('translation').textContent = t.translation;

                const input = ref('input');
                input.value = '';
                input.disabled = false;
                ref('checkBtn').disabled = false;
                ref('hintBtn').disabled = false;
                ref('hint').classList.add('hidden');
                ref('feedback').classList.add('hidden');
                // Don't steal focus (and scroll) on the very first render of a hidden tab.
                if (container.offsetParent !== null) input.focus({ preventScroll: true });
            }

            function submit() {
                if (state.answered) return;
                const t = state.queue[state.idx];
                const input = ref('input');
                if (!input.value.trim()) {
                    input.focus();
                    return;
                }
                const result = check(input.value, t.answers);
                if (result.ok) state.correct++;
                else state.mistakes.push(t);
                paintResult(input.value);
                ref('nextBtn').focus({ preventScroll: true });
                saveSession();

                if (typeof ctx.onAnswer === 'function') ctx.onAnswer(t, result.ok);
            }

            /** Shows the checked state of the current task (no counting: also used on restore). */
            function paintResult(value) {
                const t = state.queue[state.idx];
                const input = ref('input');
                const result = check(value, t.answers);
                state.answered = true;
                state.input = value;
                input.value = value;
                input.disabled = true;
                ref('checkBtn').disabled = true;
                ref('hintBtn').disabled = true;
                ref('score').textContent = String(state.correct);
                ref('category').textContent = t.category;
                ref('sentence').innerHTML = sentenceHtml(t, result.answer);

                const fb = ref('feedback');
                fb.className = result.ok ? FB_OK : FB_BAD;
                fb.dataset.result = result.ok ? 'correct' : 'wrong';
                ref('fbTitle').textContent = result.ok ? '✅ Правильно!' : '❌ Не зовсім';
                ref('fbYours').innerHTML = result.ok ? '' : `<span class="font-bold">Твоя відповідь:</span> ${
                    markWords(input.value, result.answer).map(w => `<span class="${w.ok ? WORD_OK : WORD_BAD}">${esc(w.word)}</span>`).join(' ')}`;
                ref('fbAnswer').textContent = result.answer;
                const others = t.answers.filter(a => a !== result.answer);
                ref('fbAlso').textContent = others.length ? `Також приймається: ${others.join(' / ')}` : '';
                ref('fbExplanation').textContent = t.explanation;
            }

            function next() {
                if (state.idx < state.queue.length - 1) {
                    state.idx++;
                    show();
                } else {
                    showSummary();
                }
                saveSession();
            }

            function showSummary() {
                state.finished = true;
                ref('card').classList.add('hidden');
                ref('summary').classList.remove('hidden');
                ref('sumCorrect').textContent = String(state.correct);
                ref('sumWrong').textContent = String(state.mistakes.length);
                ref('mistakesCount').textContent = String(state.mistakes.length);
                ref('retryBtn').classList.toggle('hidden', state.mistakes.length === 0);
            }

            ref('form').addEventListener('submit', e => {
                e.preventDefault();
                submit();
            });

            container.addEventListener('click', e => {
                const el = e.target.closest('[data-action]');
                if (!el || !container.contains(el)) return;
                switch (el.dataset.action) {
                    case 'hint': {
                        const t = state.queue[state.idx];
                        ref('hint').textContent = `💡 ${t.hint}`;
                        ref('category').textContent = t.category;
                        ref('hint').classList.remove('hidden');
                        ref('input').focus();
                        break;
                    }
                    case 'next': next(); break;
                    case 'retry': start([...state.mistakes]); break;
                    case 'restart': start(data.tasks); break;
                }
            });

            if (!restoreSession()) start(data.tasks);
        }
    });
})(window.EP);
