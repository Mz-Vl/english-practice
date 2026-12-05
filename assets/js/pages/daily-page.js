/**
 * Daily mix page: a short mixed session across all topics, driven by spaced repetition.
 * Also hosts progress backup (export / import / reset).
 */
(function (EP) {
    'use strict';

    const esc = EP.util.escape;
    const plural = EP.util.plural;
    const DAYS = ['день', 'дні', 'днів'];

    // Compact stat: small enough that four fit in one row on a phone, so the question stays above the fold.
    function miniStat(testid, icon, label, valueHtml) {
        return `
            <div class="min-w-0 text-center lg:text-left">
                <div data-testid="${testid}" class="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white whitespace-nowrap">${valueHtml}</div>
                <div class="text-[10px] sm:text-[11px] font-bold uppercase tracking-wide text-slate-400 truncate">${icon} ${esc(label)}</div>
            </div>`;
    }

    function layout() {
        return `
            <div class="space-y-4 sm:space-y-6">
                <div class="max-w-2xl space-y-1">
                    <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">🔥 Щоденна практика</h2>
                    <p class="hidden sm:block text-sm text-slate-600 dark:text-slate-400">${EP.srs.DAILY_SIZE} питань з усіх тем: спершу те, що пора повторити, потім нове. Помилки повертаються завтра, правильні відповіді — щоразу пізніше.</p>
                </div>

                <div data-ref="stats" data-testid="daily-stats" class="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-6"></div>

                <div data-ref="trainer"></div>

                <details class="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm" data-testid="daily-backup">
                    <summary class="cursor-pointer font-bold text-sm text-slate-800 dark:text-slate-100">💾 Прогрес і резервна копія</summary>
                    <div class="mt-3 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                        <p>Прогрес зберігається лише в цьому браузері. Щоб перенести його на інший пристрій, експортуй файл і імпортуй його там.</p>
                        <div class="flex flex-wrap gap-2">
                            <button type="button" data-action="export" data-testid="progress-export" class="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs">⬇️ Експортувати</button>
                            <label class="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-xs cursor-pointer">
                                ⬆️ Імпортувати
                                <input type="file" accept="application/json,.json" data-action="import" data-testid="progress-import" class="sr-only">
                            </label>
                            <button type="button" data-action="reset" data-testid="progress-reset" class="px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-bold text-xs">Скинути прогрес</button>
                        </div>
                        <p data-ref="backupMsg" data-testid="progress-message" class="text-xs font-semibold" role="status"></p>
                    </div>
                </details>
            </div>`;
    }

    function renderStats(el, s) {
        const pct = Math.min(100, Math.round((s.todayAnswered / s.goal) * 100));
        const done = s.todayAnswered >= s.goal;
        el.innerHTML = `
            <div class="lg:flex-1 min-w-0">
                <div class="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <span>🎯 Ціль на сьогодні</span>
                    <span data-testid="daily-today" class="${done ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}">${s.todayAnswered} / ${s.goal}</span>
                </div>
                <div class="mt-2 h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div data-testid="daily-goal-bar" class="h-full rounded-full transition-all duration-500 ${done ? 'bg-emerald-500' : 'bg-indigo-600'}" style="width: ${pct}%"></div>
                </div>
                <div class="mt-1.5 text-xs text-slate-500 dark:text-slate-400">${done ? '✅ Ціль виконано — серія продовжується!' : `Ще ${s.goal - s.todayAnswered} ${plural(s.goal - s.todayAnswered, ['відповідь', 'відповіді', 'відповідей'])} до цілі`}</div>
            </div>
            <div class="grid grid-cols-4 gap-2 lg:gap-5 pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-100 dark:border-slate-800 lg:pl-6">
                ${miniStat('daily-streak', '🔥', 'Серія', `${s.streak} ${plural(s.streak, DAYS)}`)}
                ${miniStat('daily-due', '🔁', 'Повторити', String(s.due))}
                ${miniStat('daily-mastered', '🏆', 'Засвоєно', `${s.mastered} <span class="text-xs font-semibold text-slate-400">з ${s.total}</span>`)}
                ${miniStat('daily-learning', '📚', 'Вчу / нові', `${s.learning} <span class="text-xs font-semibold text-slate-400">/ ${s.new}</span>`)}
            </div>`;
    }

    function download(filename, text) {
        const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    document.addEventListener('DOMContentLoaded', async () => {
        EP.renderHeader(document.getElementById('app-header'), {
            brandMain: 'Daily',
            brandAccent: 'Mix',
            subtitle: 'Щоденна змішана практика з усіх тем',
            homeHref: 'index.html'
        });

        const main = document.getElementById('app-main');
        main.innerHTML = layout();
        const ref = name => main.querySelector(`[data-ref="${name}"]`);

        let items;
        try {
            items = await EP.loadAllTrainerItems();
        } catch (err) {
            ref('trainer').innerHTML = `<p class="text-rose-600">${esc(err.message)}</p>`;
            return;
        }

        const refreshStats = () => renderStats(ref('stats'), EP.progress.summary(items));
        EP.progress.onChange(refreshStats);
        refreshStats();

        // Every daily question, so a saved round can be resumed after a reload even though
        // the queue itself changes as soon as answers are recorded.
        const toQuestion = it => ({ ...it.question, __topicId: it.topicId, source: it.topicTitle });
        const pool = items.map(toQuestion);
        const SESSION_KEY = 'daily';

        function startRound() {
            const queue = EP.progress.dailyQueue(items);
            const host = ref('trainer');
            host.innerHTML = '';
            if (queue.length === 0) {
                host.innerHTML = '<p class="text-center text-slate-500 py-10" data-testid="daily-empty">Поки немає питань для практики.</p>';
                return;
            }
            // A fresh element per round: the trainer binds its listeners to its container.
            const container = document.createElement('div');
            container.className = 'space-y-6';
            container.dataset.testid = 'section-trainer';
            host.appendChild(container);

            const questions = queue.map(toQuestion);
            EP.modules.trainer.render(container, {
                questions, filters: [], hideFilters: true, ordered: true, restartLabel: 'Нова порція 🔄',
                session: { key: SESSION_KEY, pool }
            }, {
                onAnswer: (q, correct) => EP.progress.record(q.__topicId, q.id, correct),
                onRestart: startRound
            });
        }
        startRound();

        // Backup actions
        const msg = text => { ref('backupMsg').textContent = text; };
        main.addEventListener('click', e => {
            const el = e.target.closest('[data-action]');
            if (!el) return;
            if (el.dataset.action === 'export') {
                download(`english-practice-progress-${EP.date.today()}.json`, EP.progress.exportJson());
                msg('Файл з прогресом збережено.');
            }
            if (el.dataset.action === 'reset') {
                if (window.confirm('Скинути весь прогрес? Цю дію не можна скасувати.')) {
                    EP.progress.reset(); // also drops saved sessions
                    startRound();
                    msg('Прогрес скинуто.');
                }
            }
        });
        main.addEventListener('change', async e => {
            const input = e.target.closest('[data-action="import"]');
            if (!input || !input.files || !input.files[0]) return;
            const ok = EP.progress.importJson(await input.files[0].text());
            input.value = '';
            if (ok) {
                EP.session.clear(SESSION_KEY);
                startRound();
                msg('Прогрес імпортовано.');
            } else {
                msg('Не вдалося імпортувати: файл пошкоджений або не з цього застосунку.');
            }
        });
    });
})(window.EP);
