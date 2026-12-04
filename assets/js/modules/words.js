/**
 * "Words" module: a personal word list with search. A click on a word opens its meaning,
 * usage note and example right below it; a second click closes it.
 *
 * Data (topic.words), built by EP.vocab.build (assets/js/core/vocab.js):
 *   tabLabel?, intro?: { label, html }, entries: [{ n, en, pos, ua, note, ex, exUa, ctx }]
 * Context: topicId — to show how well each word is learnt (shared progress with the trainer).
 */
(function (EP) {
    'use strict';

    const esc = EP.util.escape;

    const STATUS = {
        new: { label: 'нове', cls: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400' },
        learning: { label: 'вчу', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300' },
        mastered: { label: 'засвоєно', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300' }
    };

    // Search ignores case and the apostrophe variants a phone keyboard may type.
    const fold = s => String(s).toLowerCase().replace(/[‘’ʼ`´]/g, "'");

    /** The example with the practised form highlighted. */
    function exampleHtml(ex) {
        return esc(ex).replace(/\[\[(.+?)\]\]/, '<b class="text-indigo-700 dark:text-indigo-300 underline decoration-2 underline-offset-4">$1</b>');
    }

    function status(topicId, entry, cards) {
        const key = EP.srs.key(topicId, entry.n);
        return EP.srs.status(cards[key] || cards[EP.srs.key(topicId, `w${entry.n}`)]);
    }

    function row(entry, st) {
        return `
            <li data-testid="word-${entry.n}" data-search="${esc(fold(`${entry.en} ${entry.ua}`))}">
                <button type="button" data-action="toggle" data-n="${entry.n}" aria-expanded="false" aria-controls="ep-word-${entry.n}"
                        class="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-2xl">
                    <span class="min-w-0 flex-1">
                        <span class="font-bold text-slate-900 dark:text-white">${esc(entry.en)}</span>
                        <span class="text-slate-400 mx-1">—</span>
                        <span class="text-slate-600 dark:text-slate-300">${esc(entry.ua)}</span>
                    </span>
                    <span data-testid="word-status" data-status="${st}" class="shrink-0 px-2 py-0.5 rounded-md text-[11px] font-bold ${STATUS[st].cls}">${STATUS[st].label}</span>
                    <span data-ref="chevron" aria-hidden="true" class="shrink-0 text-slate-400 text-xs transition-transform duration-200">▼</span>
                </button>
                <div id="ep-word-${entry.n}" data-ref="detail" data-testid="word-detail" class="hidden px-4 pb-4 space-y-3">
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                        <span class="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 font-semibold">${esc(EP.vocab.POS_LABELS[entry.pos] || entry.pos)}</span>
                    </div>
                    <p class="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">${esc(entry.note)}</p>
                    <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-1">
                        <p class="font-semibold text-slate-900 dark:text-white">${exampleHtml(entry.ex)}</p>
                        <p class="text-sm italic text-slate-500 dark:text-slate-400">${esc(entry.exUa)}</p>
                    </div>
                </div>
            </li>`;
    }

    EP.registerModule('words', {
        tabLabel: '📒 Слова',
        badge: data => data.entries.length,

        render(container, data, ctx = {}) {
            const cards = (EP.progress && EP.progress.load().cards) || {};
            const entries = [...data.entries].sort((a, b) => a.en.localeCompare(b.en, 'en'));
            container.innerHTML = `
                ${data.intro ? `
                <div class="bg-gradient-to-r from-indigo-50 via-violet-50 to-purple-50 dark:from-indigo-950/50 dark:via-violet-950/40 dark:to-slate-900 border border-indigo-100 dark:border-indigo-900/50 rounded-2xl p-4 sm:p-5 space-y-1">
                    <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">${esc(data.intro.label)}</div>
                    <div class="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed space-y-2">${EP.util.blocks(data.intro.html)}</div>
                </div>` : ''}
                <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
                    <div class="p-3 sm:p-4 border-b border-slate-100 dark:border-slate-800">
                        <input type="search" data-ref="search" data-testid="words-search" placeholder="🔍 Пошук: англійською чи українською"
                               aria-label="Пошук слова" autocomplete="off"
                               class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    </div>
                    <ul data-ref="list" data-testid="words-list" class="p-1.5 sm:p-2 divide-y divide-slate-100 dark:divide-slate-800">
                        ${entries.map(e => row(e, status(ctx.topicId, e, cards))).join('')}
                    </ul>
                    <p data-ref="empty" data-testid="words-empty" class="hidden p-6 text-center text-sm text-slate-500">Нічого не знайдено.</p>
                </div>`;

            const ref = name => container.querySelector(`[data-ref="${name}"]`);

            container.addEventListener('click', e => {
                const btn = e.target.closest('[data-action="toggle"]');
                if (!btn || !container.contains(btn)) return;
                const li = btn.closest('li');
                const open = btn.getAttribute('aria-expanded') !== 'true';
                btn.setAttribute('aria-expanded', String(open));
                li.querySelector('[data-ref="detail"]').classList.toggle('hidden', !open);
                btn.querySelector('[data-ref="chevron"]').classList.toggle('rotate-180', open);
            });

            // Answers in the trainer or the write tab change a word's status: keep the badges current.
            if (EP.progress && EP.progress.onChange) {
                EP.progress.onChange(state => {
                    entries.forEach(entry => {
                        const st = status(ctx.topicId, entry, state.cards);
                        const badge = container.querySelector(`[data-testid="word-${entry.n}"] [data-testid="word-status"]`);
                        if (!badge || badge.dataset.status === st) return;
                        badge.dataset.status = st;
                        badge.className = `shrink-0 px-2 py-0.5 rounded-md text-[11px] font-bold ${STATUS[st].cls}`;
                        badge.textContent = STATUS[st].label;
                    });
                });
            }

            ref('search').addEventListener('input', () => {
                const q = fold(ref('search').value.trim());
                let shown = 0;
                ref('list').querySelectorAll('li').forEach(li => {
                    const hit = !q || li.dataset.search.includes(q);
                    li.classList.toggle('hidden', !hit);
                    if (hit) shown++;
                });
                ref('empty').classList.toggle('hidden', shown > 0);
            });
        }
    });
})(window.EP);
