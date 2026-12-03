/**
 * Home page: daily-mix card (goal, streak, reviews) and the list of topics
 * from data/topics.js with per-topic progress.
 */
(function (EP) {
    'use strict';

    const esc = EP.util.escape;
    const plural = EP.util.plural;

    function card(t) {
        const ready = t.status === 'ready';
        const tags = (t.tags || []).map(tag =>
            `<span class="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">${esc(tag)}</span>`
        ).join('');

        const inner = `
            <div class="flex items-start justify-between gap-3">
                <div class="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-2xl">${esc(t.icon || '📘')}</div>
                ${ready
                    ? '<span class="text-xs font-bold text-indigo-600 dark:text-indigo-400">Відкрити →</span>'
                    : '<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">Скоро</span>'}
            </div>
            <div>
                <h2 class="font-bold text-lg text-slate-900 dark:text-white leading-tight">${esc(t.title)}</h2>
                <p class="mt-1 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">${esc(t.description)}</p>
            </div>
            <div class="flex flex-wrap gap-1.5 mt-auto">${tags}</div>
            ${ready ? `<div data-progress="${esc(t.id)}" data-testid="topic-progress-${esc(t.id)}"></div>` : ''}`;

        const base = 'flex flex-col gap-4 p-5 rounded-3xl border bg-white dark:bg-slate-900 shadow-sm';
        return ready
            ? `<a href="topic.html?id=${encodeURIComponent(t.id)}" data-testid="topic-card-${esc(t.id)}"
                  class="${base} border-slate-200 dark:border-slate-800 hover:border-indigo-400 hover:shadow-md transition-all">${inner}</a>`
            : `<div data-testid="topic-card-${esc(t.id)}" aria-disabled="true"
                  class="${base} border-dashed border-slate-300 dark:border-slate-700 opacity-70">${inner}</div>`;
    }

    /**
     * Splits the registry into EP.TOPIC_GROUPS sections (in group order).
     * Topics without a known group go to a trailing "Інше" section, so a typo never hides a topic.
     */
    function groupTopics(registry, groups) {
        const known = new Set(groups.map(g => g.id));
        const sections = groups
            .map(g => ({ ...g, topics: registry.filter(t => t.group === g.id) }))
            .filter(g => g.topics.length);
        const rest = registry.filter(t => !known.has(t.group));
        if (rest.length) sections.push({ id: 'other', icon: '📚', title: 'Інше', description: '', topics: rest });
        return sections;
    }

    function section(g) {
        const ready = g.topics.filter(t => t.status === 'ready').length;
        return `
            <section data-testid="topic-group-${esc(g.id)}" aria-labelledby="group-title-${esc(g.id)}" class="space-y-4">
                <div class="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
                    <div>
                        <h3 id="group-title-${esc(g.id)}" class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">${esc(g.icon || '')} ${esc(g.title)}</h3>
                        ${g.description ? `<p class="text-sm text-slate-500 dark:text-slate-400">${esc(g.description)}</p>` : ''}
                    </div>
                    <span data-testid="topic-group-count" class="text-xs font-semibold text-slate-400 dark:text-slate-500">${ready} ${plural(ready, ['тема', 'теми', 'тем'])}</span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">${g.topics.map(card).join('')}</div>
            </section>`;
    }

    function dailyCard(s) {
        const pct = Math.min(100, Math.round((s.todayAnswered / s.goal) * 100));
        const done = s.todayAnswered >= s.goal;
        const action = s.due > 0
            ? `${s.due} ${plural(s.due, ['питання чекає', 'питання чекають', 'питань чекають'])} на повторення`
            : s.new > 0 ? `${s.new} ${plural(s.new, ['нове питання', 'нові питання', 'нових питань'])} попереду` : 'Усе повторено — можна потренуватися ще';
        return `
            <a href="daily.html" data-testid="daily-link" class="block p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md hover:shadow-lg transition-all">
                <div class="flex flex-wrap items-start justify-between gap-4">
                    <div class="space-y-1">
                        <div class="text-xs font-bold uppercase tracking-wider text-indigo-200">🔥 Щоденна практика</div>
                        <div class="text-xl sm:text-2xl font-extrabold">${done ? 'Ціль на сьогодні виконано!' : 'Почати щоденну порцію'}</div>
                        <div class="text-sm text-indigo-100" data-testid="daily-card-action">${action}</div>
                    </div>
                    <div class="text-right">
                        <div class="text-3xl font-extrabold leading-none" data-testid="daily-card-streak">${s.streak}</div>
                        <div class="text-xs text-indigo-200">${plural(s.streak, ['день', 'дні', 'днів'])} поспіль</div>
                    </div>
                </div>
                <div class="mt-4 flex items-center gap-3">
                    <div class="flex-1 h-2 bg-white/20 rounded-full overflow-hidden">
                        <div class="h-full bg-white rounded-full" style="width: ${pct}%"></div>
                    </div>
                    <span class="text-xs font-bold" data-testid="daily-card-today">${s.todayAnswered} / ${s.goal}</span>
                </div>
            </a>`;
    }

    /** Stacked bar: mastered / learning / new. */
    function topicProgress(s) {
        const w = n => (s.total ? (n / s.total) * 100 : 0).toFixed(1);
        return `
            <div class="space-y-1.5">
                <div class="flex h-1.5 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <div class="bg-emerald-500" style="width: ${w(s.mastered)}%"></div>
                    <div class="bg-amber-400" style="width: ${w(s.learning)}%"></div>
                </div>
                <div class="flex flex-wrap gap-x-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <span data-testid="progress-mastered">🏆 засвоєно ${s.mastered}</span>
                    <span data-testid="progress-learning">📚 вчу ${s.learning}</span>
                    <span data-testid="progress-new">✨ нові ${s.new}</span>
                </div>
            </div>`;
    }

    async function renderProgress() {
        const items = await EP.loadAllTrainerItems();
        document.getElementById('daily-card').innerHTML = dailyCard(EP.progress.summary(items));
        document.querySelectorAll('[data-progress]').forEach(el => {
            const own = items.filter(it => it.topicId === el.dataset.progress);
            el.innerHTML = own.length ? topicProgress(EP.progress.summary(own)) : '';
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        EP.renderHeader(document.getElementById('app-header'), {
            brandMain: 'English',
            brandAccent: 'Practice',
            subtitle: 'Щоденна практика граматики для живого спілкування'
        });

        document.getElementById('topic-list').innerHTML =
            groupTopics(EP.TOPIC_REGISTRY || [], EP.TOPIC_GROUPS || []).map(section).join('');
        renderProgress().catch(err => console.warn('Progress is unavailable:', err));
        // Coming back via the browser's back button may restore a cached page: refresh the numbers.
        window.addEventListener('pageshow', e => { if (e.persisted) renderProgress(); });
    });
})(window.EP);
