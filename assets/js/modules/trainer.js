/**
 * "Trainer" module: multiple-choice questions set in real-life situations.
 *
 * Data (topic.trainer):
 *   filters: [{ id, label, match: { <question field>: <value> } }]  — "All" is added automatically
 *   questions: [{ id, type, tricky, category, context, sentence (with ___), translation,
 *                 options[], correct (index), tenseName, explanation, visualHint?,
 *                 source? }]   — shown above the question from the start (the daily mix puts the topic here)
 *   The category often names the answer ("should have + V3"), so it is shown only after answering.
 *   hideFilters?: true  — hide the filter row and the session stats (used by the daily mix: it has its own)
 *   restartLabel?      — text of the restart button
 *   ordered?: true      — keep the given order instead of shuffling (the daily mix is already prioritised)
 *
 * Context (3rd render argument, optional):
 *   topicId            — used for data-topic on the quiz card
 *   onAnswer(q, ok)    — called after every answer (progress tracking)
 *   onRestart()        — replaces the default "restart" behaviour (daily mix builds a new queue)
 *
 * A question may carry __topicId (daily mix mixes several topics).
 */
(function (EP) {
    'use strict';

    const esc = EP.util.escape;
    const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

    const FILTER_ACTIVE = 'px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white transition-all shadow-sm';
    const FILTER_IDLE = 'px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all';

    const OPT_IDLE = 'p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:border-indigo-500 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30 text-left font-semibold text-base text-slate-800 dark:text-slate-100 transition-all flex items-center gap-3';
    const OPT_CORRECT = 'p-4 rounded-2xl border-2 border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-left font-bold text-base text-emerald-900 dark:text-emerald-200 flex items-center gap-3 shadow-sm';
    const OPT_WRONG = 'p-4 rounded-2xl border-2 border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-left font-semibold text-base text-rose-900 dark:text-rose-200 flex items-center gap-3 opacity-90';
    const OPT_DIMMED = 'p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/30 text-left font-medium text-base text-slate-400 flex items-center gap-3 opacity-50';

    const FB_BASE = 'mt-6 p-4 sm:p-5 rounded-2xl border animate-pop';
    const FB_OK = `${FB_BASE} bg-emerald-50 border-emerald-200 text-emerald-950 dark:bg-emerald-950/40 dark:border-emerald-800/60 dark:text-emerald-100`;
    const FB_BAD = `${FB_BASE} bg-rose-50 border-rose-200 text-rose-950 dark:bg-rose-950/40 dark:border-rose-800/60 dark:text-rose-100`;

    function matches(question, match) {
        return Object.entries(match).every(([key, value]) => question[key] === value);
    }

    function template(data) {
        const filters = [{ id: 'all', label: `Усі (${data.questions.length})` }, ...(data.filters || [])];
        return `
            <div class="${data.hideFilters ? 'hidden' : 'flex'} bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div class="${data.hideFilters ? 'hidden' : 'flex'} flex-wrap items-center gap-1.5" data-testid="trainer-filters">
                    ${filters.map(f => `
                        <button type="button" data-action="filter" data-filter="${esc(f.id)}" data-testid="filter-${esc(f.id)}" class="${FILTER_IDLE}">${esc(f.label)}</button>`).join('')}
                </div>
                <div class="flex items-center gap-4 self-end md:self-auto">
                    <div class="flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-3 py-1.5 rounded-xl border border-amber-200/60 dark:border-amber-800/50">
                        <span>🔥 Серія:</span><span data-ref="streak" data-testid="stat-streak">0</span>
                    </div>
                    <div class="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1.5 rounded-xl border border-emerald-200/60 dark:border-emerald-800/50">
                        <span>✓ Точність:</span><span data-ref="accuracy" data-testid="stat-accuracy">0%</span>
                    </div>
                </div>
            </div>

            <div data-ref="card" data-testid="quiz-card" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-8 shadow-sm max-w-3xl mx-auto">
                <div class="flex items-center justify-between text-xs font-semibold text-slate-400 mb-2">
                    <span data-ref="progressText" data-testid="quiz-progress"></span>
                    <span data-ref="category" data-testid="quiz-category" class="text-right text-indigo-600 dark:text-indigo-400"></span>
                </div>
                <div class="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-6">
                    <div data-ref="progressBar" class="h-full bg-indigo-600 transition-all duration-300 rounded-full" style="width: 5%"></div>
                </div>

                <div class="mb-4 inline-flex items-start gap-2.5 px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    <span class="text-base leading-none">🎬</span>
                    <div><span class="font-bold text-slate-800 dark:text-slate-200">Ситуація: </span><span data-ref="context" data-testid="quiz-context"></span></div>
                </div>

                <div class="my-5">
                    <p data-ref="sentence" data-testid="quiz-sentence" class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-relaxed"></p>
                    <p data-ref="translation" class="text-sm text-slate-500 dark:text-slate-400 mt-1.5"></p>
                </div>

                <div data-ref="options" data-testid="quiz-options" class="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6"></div>

                <div data-ref="feedback" data-testid="quiz-feedback" class="hidden ${FB_BASE}">
                    <div class="flex items-start justify-between gap-3">
                        <div data-ref="fbTitle" data-testid="feedback-title" class="flex items-center gap-2 font-bold text-base"></div>
                        <span data-ref="fbTense" class="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-white/80 dark:bg-slate-900/80"></span>
                    </div>
                    <p data-ref="fbExplanation" class="mt-2.5 text-sm leading-relaxed"></p>
                    <div class="mt-4 pt-3 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                        <div data-ref="fbHint" class="text-xs font-mono opacity-85"></div>
                        <button type="button" data-action="next" data-ref="nextBtn" data-testid="next-question"
                            class="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-sm hover:opacity-90 transition-opacity shadow-sm ml-auto">
                            Наступне питання →
                        </button>
                    </div>
                </div>
            </div>

            <div data-ref="summary" data-testid="quiz-summary" class="hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-sm max-w-2xl mx-auto text-center space-y-6 animate-pop">
                <div class="w-16 h-16 mx-auto rounded-2xl bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-3xl">🏆</div>
                <div>
                    <h3 class="text-2xl font-extrabold text-slate-900 dark:text-white">Тренування завершено!</h3>
                    <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">Чудова робота! Ось твої результати за цю сесію:</p>
                </div>
                <div class="grid grid-cols-3 gap-3 max-w-md mx-auto">
                    <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70">
                        <div data-ref="sumCorrect" data-testid="sum-correct" class="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">0</div>
                        <div class="text-xs text-slate-500 mt-0.5">Правильно</div>
                    </div>
                    <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70">
                        <div data-ref="sumWrong" data-testid="sum-wrong" class="text-2xl font-extrabold text-rose-600 dark:text-rose-400">0</div>
                        <div class="text-xs text-slate-500 mt-0.5">Помилок</div>
                    </div>
                    <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70">
                        <div data-ref="sumPercent" data-testid="sum-percent" class="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">0%</div>
                        <div class="text-xs text-slate-500 mt-0.5">Точність</div>
                    </div>
                </div>
                <div class="flex flex-wrap justify-center gap-3 pt-2">
                    <button type="button" data-action="retry-mistakes" data-ref="retryBtn" data-testid="retry-mistakes"
                        class="hidden px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm transition-colors shadow-sm">
                        🔄 Повторити тільки помилки (<span data-ref="mistakesCount">0</span>)
                    </button>
                    <button type="button" data-action="restart" data-testid="restart"
                        class="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-colors shadow-sm">
                        ${esc(data.restartLabel || 'Почати заново')}
                    </button>
                </div>
            </div>`;
    }

    EP.registerModule('trainer', {
        tabLabel: '🎯 Тренажер',
        badge: data => data.questions.length,

        render(container, data, ctx = {}) {
            container.innerHTML = template(data);
            const ref = name => container.querySelector(`[data-ref="${name}"]`);

            const state = {
                filter: 'all',
                queue: [],
                idx: 0,
                streak: 0,
                correct: 0,
                answered: 0,
                mistakes: [],
                isAnswered: false
            };

            function questionsFor(filterId) {
                if (filterId === 'all') return data.questions;
                const f = (data.filters || []).find(x => x.id === filterId);
                return f ? data.questions.filter(q => matches(q, f.match)) : data.questions;
            }

            function startSession(questions) {
                Object.assign(state, { queue: data.ordered ? [...questions] : EP.util.shuffle(questions), idx: 0, streak: 0, correct: 0, answered: 0, mistakes: [] });
                updateStats();
                ref('summary').classList.add('hidden');
                ref('card').classList.remove('hidden');
                renderQuestion();
            }

            function setFilter(filterId) {
                state.filter = filterId;
                container.querySelectorAll('[data-action="filter"]').forEach(btn => {
                    const active = btn.dataset.filter === filterId;
                    btn.className = active ? FILTER_ACTIVE : FILTER_IDLE;
                    btn.setAttribute('aria-pressed', String(active));
                });
                startSession(questionsFor(filterId));
            }

            function updateStats() {
                ref('streak').textContent = state.streak;
                const acc = state.answered === 0 ? 0 : Math.round((state.correct / state.answered) * 100);
                ref('accuracy').textContent = `${acc}%`;
            }

            function renderQuestion() {
                state.isAnswered = false;
                const q = state.queue[state.idx];
                if (!q) return;

                ref('feedback').classList.add('hidden');
                // Stable hooks for progress tracking and tests (questions are shuffled).
                ref('card').dataset.topic = q.__topicId || ctx.topicId || '';
                ref('card').dataset.qid = String(q.id);
                ref('progressText').textContent = `Питання ${state.idx + 1} з ${state.queue.length}`;
                ref('category').textContent = q.source || '';
                ref('progressBar').style.width = `${Math.max(5, (state.idx / state.queue.length) * 100)}%`;
                ref('context').textContent = q.context;
                ref('sentence').innerHTML = esc(q.sentence).replace('___',
                    '<span data-ref="blank" data-testid="sentence-blank" class="inline-block min-w-[110px] border-b-2 border-dashed border-indigo-500 text-indigo-600 dark:text-indigo-400 px-2 text-center">...</span>');
                ref('translation').textContent = q.translation;

                ref('options').innerHTML = q.options.map((opt, i) => `
                    <button type="button" data-action="answer" data-index="${i}" data-testid="option-${i}" class="${OPT_IDLE}">
                        <span class="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs font-bold text-slate-500 shrink-0">${LETTERS[i]}</span>
                        <span>${esc(opt)}</span>
                    </button>`).join('');
            }

            function answer(selected) {
                if (state.isAnswered) return;
                state.isAnswered = true;

                const q = state.queue[state.idx];
                const isCorrect = selected === q.correct;
                state.answered++;

                const blank = ref('blank');
                if (blank) {
                    blank.textContent = q.options[q.correct];
                    blank.className = isCorrect
                        ? 'inline-block px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 font-extrabold'
                        : 'inline-block px-2 py-0.5 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-extrabold';
                }

                ref('options').querySelectorAll('[data-action="answer"]').forEach(btn => {
                    const i = Number(btn.dataset.index);
                    btn.disabled = true;
                    btn.className = i === q.correct ? OPT_CORRECT : (i === selected ? OPT_WRONG : OPT_DIMMED);
                });

                if (isCorrect) {
                    state.correct++;
                    state.streak++;
                } else {
                    state.streak = 0;
                    if (!state.mistakes.includes(q)) state.mistakes.push(q);
                }
                updateStats();
                if (typeof ctx.onAnswer === 'function') ctx.onAnswer(q, isCorrect);

                const fb = ref('feedback');
                fb.className = isCorrect ? FB_OK : FB_BAD;
                fb.dataset.result = isCorrect ? 'correct' : 'wrong';
                ref('fbTitle').innerHTML = isCorrect
                    ? '<span class="text-emerald-600 dark:text-emerald-400 text-xl">✓</span> <span>Точно в ціль!</span>'
                    : '<span class="text-rose-600 dark:text-rose-400 text-xl">✕</span> <span>Трохи не той відтінок сенсу</span>';
                ref('fbTense').textContent = q.tenseName;
                ref('category').textContent = [q.source, q.category].filter(Boolean).join(' · ');
                ref('fbExplanation').textContent = q.explanation;
                ref('fbHint').textContent = q.visualHint ? `Схема: ${q.visualHint}` : '';
                ref('fbHint').classList.toggle('hidden', !q.visualHint);
                ref('nextBtn').textContent = state.idx + 1 >= state.queue.length ? 'Завершити сесію 🏆' : 'Наступне питання →';
            }

            function next() {
                state.idx++;
                if (state.idx >= state.queue.length) showSummary();
                else renderQuestion();
            }

            function showSummary() {
                ref('card').classList.add('hidden');
                ref('summary').classList.remove('hidden');
                const acc = state.answered === 0 ? 0 : Math.round((state.correct / state.answered) * 100);
                ref('sumCorrect').textContent = state.correct;
                ref('sumWrong').textContent = state.answered - state.correct;
                ref('sumPercent').textContent = `${acc}%`;
                ref('retryBtn').classList.toggle('hidden', state.mistakes.length === 0);
                ref('mistakesCount').textContent = state.mistakes.length;
            }

            container.addEventListener('click', e => {
                const el = e.target.closest('[data-action]');
                if (!el || !container.contains(el)) return;
                switch (el.dataset.action) {
                    case 'filter': setFilter(el.dataset.filter); break;
                    case 'answer': answer(Number(el.dataset.index)); break;
                    case 'next': next(); break;
                    case 'retry-mistakes': {
                        // Keep question objects, not ids: ids repeat across topics in the daily mix.
                        startSession([...state.mistakes]);
                        break;
                    }
                    case 'restart':
                        if (typeof ctx.onRestart === 'function') ctx.onRestart();
                        else setFilter(state.filter);
                        break;
                }
            });

            setFilter('all');
        }
    });
})(window.EP);
