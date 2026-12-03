/**
 * Головна сторінка: список тем із data/topics.js.
 */
(function (EP) {
    'use strict';

    const esc = EP.util.escape;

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
            <div class="flex flex-wrap gap-1.5 mt-auto">${tags}</div>`;

        const base = 'flex flex-col gap-4 p-5 rounded-3xl border bg-white dark:bg-slate-900 shadow-sm';
        return ready
            ? `<a href="topic.html?id=${encodeURIComponent(t.id)}" data-testid="topic-card-${esc(t.id)}"
                  class="${base} border-slate-200 dark:border-slate-800 hover:border-indigo-400 hover:shadow-md transition-all">${inner}</a>`
            : `<div data-testid="topic-card-${esc(t.id)}" aria-disabled="true"
                  class="${base} border-dashed border-slate-300 dark:border-slate-700 opacity-70">${inner}</div>`;
    }

    document.addEventListener('DOMContentLoaded', () => {
        EP.renderHeader(document.getElementById('app-header'), {
            brandMain: 'English',
            brandAccent: 'Practice',
            subtitle: 'Щоденна практика граматики для живого спілкування'
        });

        document.getElementById('topic-list').innerHTML = (EP.TOPIC_REGISTRY || []).map(card).join('');
    });
})(window.EP);
