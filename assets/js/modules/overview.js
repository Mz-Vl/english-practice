/**
 * "Overview" module: types of a construction grouped into columns. A click on a card opens its
 * detail right below it (phones: under the card; wider screens: under that row of columns),
 * a second click or "Згорнути" closes it — the learner never loses the place in the list.
 * Generic enough for any topic whose types differ along one main axis
 * (e.g. Conditionals: real vs unreal; Modal Verbs: certainty levels).
 *
 * Data (topic.overview):
 *   tabLabel?, mobileLabel?
 *   intro: { label, html }   — html: a string or an array of blocks (see EP.util.blocks)
 *   columns: [{ id, label, hint, tone: 'emerald'|'violet'|'sky'|'amber' }]
 *   items: [{ id, column, name, short,
 *             flow: [{ label, value }]          — e.g. condition time → result time
 *             formula: [{ label, value }]       — e.g. IF-clause / main clause
 *             essence, nuance, markers[], scenarioTag,
 *             exampleEn (HTML), exampleUa, exampleWhy,
 *             visual? }]                         — a memory picture, see assets/js/core/visuals.js
 *   intro.visual? — a picture (or a list of them) for the whole topic
 */
(function (EP) {
    'use strict';

    const esc = EP.util.escape;

    // Full class names only (never concatenated) so Tailwind can find them.
    const TONES = {
        emerald: {
            dot: 'bg-emerald-500',
            head: 'text-emerald-700 dark:text-emerald-300',
            badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300',
            chip: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800/60',
            active: 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 dark:border-emerald-500',
            formula: 'border-emerald-200 dark:border-emerald-800/60'
        },
        violet: {
            dot: 'bg-violet-500',
            head: 'text-violet-700 dark:text-violet-300',
            badge: 'bg-violet-100 text-violet-800 dark:bg-violet-900/60 dark:text-violet-300',
            chip: 'bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/40 dark:text-violet-200 dark:border-violet-800/60',
            active: 'border-violet-500 bg-violet-50/70 dark:bg-violet-950/40 dark:border-violet-500',
            formula: 'border-violet-200 dark:border-violet-800/60'
        },
        sky: {
            dot: 'bg-sky-500',
            head: 'text-sky-700 dark:text-sky-300',
            badge: 'bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-300',
            chip: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/40 dark:text-sky-200 dark:border-sky-800/60',
            active: 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/40 dark:border-sky-500',
            formula: 'border-sky-200 dark:border-sky-800/60'
        },
        amber: {
            dot: 'bg-amber-500',
            head: 'text-amber-700 dark:text-amber-300',
            badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300',
            chip: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-800/60',
            active: 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 dark:border-amber-500',
            formula: 'border-amber-200 dark:border-amber-800/60'
        }
    };

    const CARD_BASE = 'w-full text-left p-3.5 rounded-2xl border-2 transition-all duration-200 flex flex-col gap-2';
    const CARD_IDLE = `${CARD_BASE} bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-slate-600`;

    function flowChips(flow, tone) {
        return `
            <div class="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                ${flow.map((f, i) => `
                    <span class="px-2 py-0.5 rounded-md border ${tone.chip}">
                        <span class="opacity-70">${esc(f.label)}:</span> ${esc(f.value)}
                    </span>${i < flow.length - 1 ? '<span class="text-slate-400" aria-hidden="true">→</span>' : ''}`).join('')}
            </div>`;
    }

    function itemCard(item, tone) {
        return `
            <button type="button" data-action="select" data-id="${esc(item.id)}" data-testid="overview-item-${esc(item.id)}"
                    aria-expanded="false" aria-controls="ep-overview-detail" class="${CARD_IDLE}">
                <div class="flex items-center justify-between gap-2 w-full">
                    <span class="font-bold text-sm sm:text-base text-slate-900 dark:text-white leading-tight">${esc(item.name)}</span>
                    <span class="flex items-center gap-2 shrink-0">
                        <span class="w-2.5 h-2.5 rounded-full ${tone.dot}"></span>
                        <span data-ref="chevron" aria-hidden="true" class="text-slate-400 text-xs transition-transform duration-200">▼</span>
                    </span>
                </div>
                <span class="text-xs text-slate-500 dark:text-slate-400">${esc(item.short)}</span>
                ${item.flow ? flowChips(item.flow, tone) : ''}
            </button>`;
    }

    function template(data) {
        return `
            <div class="bg-gradient-to-r from-indigo-50 via-violet-50 to-purple-50 dark:from-indigo-950/50 dark:via-violet-950/40 dark:to-slate-900 border border-indigo-100 dark:border-indigo-900/50 rounded-2xl p-4 sm:p-5 space-y-1">
                <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">${esc(data.intro.label)}</div>
                <div data-testid="intro-text" class="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed space-y-2.5">${EP.util.blocks(data.intro.html)}</div>
                ${data.intro.visual ? `<div data-ref="intro-visual" data-testid="overview-intro-visual" class="pt-3 grid gap-3 ${Array.isArray(data.intro.visual) && data.intro.visual.length > 1 ? 'lg:grid-cols-2' : ''}">${EP.visuals.render(data.intro.visual)}</div>` : ''}
            </div>

            <p data-testid="overview-hint" class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">👆 Натисни на картку — під нею відкриється пояснення з прикладом. Ще одне натискання ховає його.</p>

            <div data-ref="grid" class="grid grid-cols-1 ${data.columns.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-4" data-testid="overview-columns">
                ${data.columns.map(col => {
                    const tone = TONES[col.tone] || TONES.emerald;
                    const items = data.items.filter(it => it.column === col.id);
                    return `
                    <div class="space-y-2.5" data-testid="overview-column-${esc(col.id)}">
                        <div>
                            <div class="flex items-center gap-2 font-extrabold ${tone.head}">
                                <span class="w-2.5 h-2.5 rounded-full ${tone.dot}"></span>${esc(col.label)}
                            </div>
                            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">${esc(col.hint)}</p>
                        </div>
                        ${items.map(it => itemCard(it, tone)).join('')}
                    </div>`;
                }).join('')}
            </div>

            <div data-ref="detail" id="ep-overview-detail" data-testid="overview-detail" role="region" class="hidden col-span-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-sm"></div>`;
    }

    function detail(item, tone) {
        return `
            <div class="animate-pop space-y-5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                        <span data-testid="overview-badge" class="px-2.5 py-1 rounded-lg text-xs font-bold ${tone.badge}">${esc(item.name)}</span>
                        <span class="text-xs font-medium text-slate-500 dark:text-slate-400">• ${esc(item.short)}</span>
                    </div>
                    ${item.flow ? flowChips(item.flow, tone) : ''}
                </div>

                <div class="grid grid-cols-1 ${item.formula.length > 1 ? 'sm:grid-cols-2' : ''} gap-3" data-testid="overview-formula">
                    ${item.formula.map(f => `
                        <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border ${tone.formula}">
                            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">${esc(f.label)}</div>
                            <div class="font-mono text-sm font-bold text-slate-800 dark:text-slate-100">${esc(f.value)}</div>
                        </div>`).join('')}
                </div>

                ${item.visual ? `<div data-ref="item-visual" data-testid="overview-visual">${EP.visuals.render(item.visual)}</div>` : ''}

                <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <div class="lg:col-span-7 space-y-4">
                        <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
                            <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">Коли вживати (простою мовою):</div>
                            <p data-testid="overview-essence" class="text-base sm:text-lg font-semibold text-slate-900 dark:text-white leading-snug">${esc(item.essence)}</p>
                            <p class="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">${esc(item.nuance)}</p>
                        </div>
                        <div class="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Слова-тригери:</div>
                            <div class="flex flex-wrap gap-1.5">
                                ${item.markers.map(m => `<span class="px-2 py-0.5 rounded-md text-xs font-mono font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700">${esc(m)}</span>`).join('')}
                            </div>
                        </div>
                    </div>

                    <div class="lg:col-span-5 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 dark:from-slate-800 dark:to-slate-900 text-white shadow-md space-y-3">
                        <div class="flex items-center justify-between gap-2">
                            <span class="text-xs font-bold uppercase tracking-wider text-indigo-300">💬 Живий приклад</span>
                            <span class="text-[11px] px-2 py-0.5 rounded-md bg-white/10 text-slate-200">${esc(item.scenarioTag)}</span>
                        </div>
                        <p class="text-base sm:text-lg font-semibold leading-snug text-white">${item.exampleEn}</p>
                        <p class="text-sm text-slate-300 italic border-l-2 border-indigo-400 pl-3">${esc(item.exampleUa)}</p>
                        <div class="pt-2 border-t border-white/10">
                            <div class="text-[11px] font-bold text-emerald-300 uppercase mb-0.5">Чому саме ця форма?</div>
                            <p class="text-xs text-slate-300 leading-relaxed">${esc(item.exampleWhy)}</p>
                        </div>
                    </div>
                </div>

                <div class="flex justify-center">
                    <button type="button" data-action="close" data-testid="overview-close" class="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs hover:bg-slate-200 dark:hover:bg-slate-700">▲ Згорнути</button>
                </div>
            </div>`;
    }

    EP.registerModule('overview', {
        tabLabel: '🧭 Карта',

        render(container, data) {
            container.innerHTML = template(data);
            EP.visuals.mount(container.querySelector('[data-ref="intro-visual"]'), data.intro.visual);
            const detailEl = container.querySelector('[data-ref="detail"]');
            const grid = container.querySelector('[data-ref="grid"]');
            const buttons = () => [...container.querySelectorAll('[data-action="select"]')];
            const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            // Space taken by the sticky header and tab bar at the top of the page.
            const TOP_OFFSET = 140;
            let openId = null;

            const toneOf = item => {
                const col = data.columns.find(c => c.id === item.column);
                return TONES[col && col.tone] || TONES.emerald;
            };
            const buttonOf = id => buttons().find(b => b.dataset.id === id);

            function markButtons() {
                buttons().forEach(btn => {
                    const active = btn.dataset.id === openId;
                    const it = data.items.find(x => x.id === btn.dataset.id);
                    btn.className = active ? `${CARD_BASE} shadow-sm ${toneOf(it).active}` : CARD_IDLE;
                    btn.setAttribute('aria-expanded', String(active));
                    btn.querySelector('[data-ref="chevron"]').classList.toggle('rotate-180', active);
                });
            }

            /** Puts the detail right after the card (one column) or after the card's row of columns. */
            function place() {
                const btn = openId && buttonOf(openId);
                if (!btn) return;
                const perRow = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length;
                if (perRow <= 1) {
                    btn.after(detailEl);
                    return;
                }
                const groups = [...grid.children].filter(el => el !== detailEl);
                const index = groups.indexOf(btn.closest('[data-testid^="overview-column-"]'));
                const rowEnd = Math.min(groups.length, Math.ceil((index + 1) / perRow) * perRow) - 1;
                groups[rowEnd].after(detailEl);
            }

            function open(id) {
                const item = data.items.find(it => it.id === id);
                const btn = buttonOf(id);
                if (!item || !btn) return;
                // Closing another detail above can shift the card: keep it where the finger was.
                const before = btn.getBoundingClientRect().top;
                openId = id;
                markButtons();
                detailEl.innerHTML = detail(item, toneOf(item));
                detailEl.setAttribute('aria-label', item.name);
                detailEl.classList.remove('hidden');
                place();
                EP.visuals.mount(detailEl.querySelector('[data-ref="item-visual"]'), item.visual);
                const shift = btn.getBoundingClientRect().top - before;
                if (shift) window.scrollBy(0, shift);

                // Show the beginning of the detail, keeping the card on screen when both fit.
                const cardTop = btn.getBoundingClientRect().top;
                const detailTop = detailEl.getBoundingClientRect().top;
                if (detailTop > window.innerHeight * 0.7) {
                    const target = detailTop - cardTop < window.innerHeight * 0.45
                        ? cardTop - TOP_OFFSET
                        : detailTop - window.innerHeight * 0.3;
                    window.scrollBy({ top: target, behavior: reduced() ? 'auto' : 'smooth' });
                }
            }

            function close() {
                const btn = openId && buttonOf(openId);
                openId = null;
                markButtons();
                detailEl.classList.add('hidden');
                detailEl.innerHTML = '';
                if (!btn) return;
                // Back to the card the learner opened, if it went off screen.
                const top = btn.getBoundingClientRect().top;
                if (top < TOP_OFFSET || top > window.innerHeight - 80) {
                    window.scrollBy({ top: top - TOP_OFFSET - 16, behavior: reduced() ? 'auto' : 'smooth' });
                }
                btn.focus({ preventScroll: true });
            }

            container.addEventListener('click', e => {
                if (e.target.closest('[data-action="close"]')) { close(); return; }
                const el = e.target.closest('[data-action="select"]');
                if (!el || !container.contains(el)) return;
                if (el.dataset.id === openId) close();
                else open(el.dataset.id);
            });

            // Rotating a phone or resizing the window changes the number of columns.
            window.addEventListener('resize', () => { if (openId) place(); });
        }
    });
})(window.EP);
