/**
 * "Versus" module: side-by-side comparison of two easily confused constructions.
 *
 * Data (topic.versus):
 *   title, description
 *   pairs: [{ id, title, subtitle, leftName, leftTag, leftRule, leftExample (HTML), leftUa,
 *             rightName, rightTag, rightRule, rightExample (HTML), rightUa, lifehack,
 *             visual? }]   — a memory picture, see assets/js/core/visuals.js
 */
(function (EP) {
    'use strict';

    const esc = EP.util.escape;

    const BTN_ACTIVE = 'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border-2 transition-all bg-indigo-600 border-indigo-600 text-white shadow-sm';
    const BTN_IDLE = 'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-400';

    function side(name, tag, rule, example, ua, isRight) {
        const box = isRight
            ? 'bg-indigo-50/40 dark:bg-indigo-950/25 border-indigo-200/80 dark:border-indigo-900/60'
            : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/80';
        const tagCls = isRight
            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300'
            : 'bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-300';
        const exBox = isRight
            ? 'border-indigo-200/60 dark:border-indigo-800/50'
            : 'border-slate-200/70 dark:border-slate-700/70';
        return `
            <div class="p-5 rounded-2xl border ${box} flex flex-col justify-between space-y-4">
                <div>
                    <div class="flex items-center justify-between gap-2 mb-2">
                        <span class="font-extrabold text-base text-slate-900 dark:text-white">${esc(name)}</span>
                        <span class="px-2.5 py-0.5 rounded-md text-[11px] font-bold ${tagCls}">${esc(tag)}</span>
                    </div>
                    <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">${esc(rule)}</p>
                </div>
                <div class="p-3.5 rounded-xl bg-white dark:bg-slate-900 border ${exBox} space-y-1.5">
                    <p class="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">${example}</p>
                    <p class="text-xs text-slate-500 dark:text-slate-400">${esc(ua)}</p>
                </div>
            </div>`;
    }

    function pairCard(p) {
        return `
            <div class="animate-pop space-y-6">
                <div class="border-b border-slate-100 dark:border-slate-800 pb-4">
                    <h3 class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white" data-testid="versus-title">${esc(p.title)}</h3>
                    <p class="text-sm text-indigo-600 dark:text-indigo-400 font-medium mt-0.5">${esc(p.subtitle)}</p>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5 relative">
                    ${side(p.leftName, p.leftTag, p.leftRule, p.leftExample, p.leftUa, false)}
                    ${side(p.rightName, p.rightTag, p.rightRule, p.rightExample, p.rightUa, true)}
                </div>
                ${p.visual ? `<div data-ref="pair-visual" data-testid="versus-visual" class="grid gap-3 ${Array.isArray(p.visual) && p.visual.length > 1 ? 'md:grid-cols-2' : ''}">${EP.visuals.render(p.visual)}</div>` : ''}
                <div class="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/50 flex items-start gap-3">
                    <span class="text-xl leading-none">🧠</span>
                    <div>
                        <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-0.5">Швидкий тест у голові:</div>
                        <p class="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">${esc(p.lifehack)}</p>
                    </div>
                </div>
            </div>`;
    }

    EP.registerModule('versus', {
        tabLabel: '⚔️ Порівняння',

        render(container, data) {
            container.innerHTML = `
                <div class="max-w-2xl">
                    <h2 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">${esc(data.title)}</h2>
                    <p class="text-sm text-slate-600 dark:text-slate-400 mt-1">${esc(data.description)}</p>
                </div>
                <div class="flex flex-wrap gap-2" data-testid="versus-selector">
                    ${data.pairs.map(p => `
                        <button type="button" data-action="select" data-id="${esc(p.id)}" data-testid="versus-btn-${esc(p.id)}" aria-controls="ep-versus-card" class="${BTN_IDLE}">${esc(p.title)}</button>`).join('')}
                </div>
                <div data-ref="card" id="ep-versus-card" data-testid="versus-card" role="region" aria-live="polite" class="basis-full w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-7 shadow-sm space-y-6"></div>`;

            const card = container.querySelector('[data-ref="card"]');
            const row = container.querySelector('[data-testid="versus-selector"]');
            const buttons = () => row.querySelectorAll('[data-action="select"]');
            const buttonOf = id => [...buttons()].find(b => b.dataset.id === id);
            let currentId = null;
            // The comparison opens right under the row of the chosen pair (like the tense map).
            const place = () => currentId && EP.util.placeAfterRow(card, buttons(), buttonOf(currentId));

            function select(id, { reveal = false } = {}) {
                const pair = data.pairs.find(p => p.id === id);
                if (!pair) return;
                currentId = id;
                const btn = buttonOf(id);
                const topBefore = btn.getBoundingClientRect().top;
                place();
                card.classList.remove('hidden');
                card.setAttribute('aria-label', pair.title);
                container.querySelectorAll('[data-action="select"]').forEach(btn => {
                    const active = btn.dataset.id === id;
                    btn.className = active ? BTN_ACTIVE : BTN_IDLE;
                    btn.setAttribute('aria-pressed', String(active));
                    btn.setAttribute('aria-expanded', String(active));
                });
                card.innerHTML = pairCard(pair);
                EP.visuals.mount(card.querySelector('[data-ref="pair-visual"]'), pair.visual);
                if (reveal) EP.util.revealBelow(btn, card, topBefore);
            }

            container.addEventListener('click', e => {
                const el = e.target.closest('[data-action="select"]');
                if (!el || !container.contains(el)) return;
                // A second click on the open pair hides the comparison (like the tense map).
                if (el.dataset.id === currentId && !card.classList.contains('hidden')) collapse();
                else select(el.dataset.id, { reveal: true });
            });

            function collapse() {
                card.classList.add('hidden');
                buttons().forEach(btn => {
                    btn.className = BTN_IDLE;
                    btn.setAttribute('aria-pressed', 'false');
                    btn.setAttribute('aria-expanded', 'false');
                });
            }

            select(data.pairs[0].id);
            EP.util.onWidthChange(row, place);
        }
    });
})(window.EP);
