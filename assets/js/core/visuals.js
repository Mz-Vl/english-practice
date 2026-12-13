/**
 * Memory visuals: small pictures that make a rule easy to recall.
 *
 * Topic files describe a visual as plain data; this file turns it into HTML.
 * Modules call EP.visuals.render(spec) inside their template and
 * EP.visuals.mount(root) once the HTML is in the DOM (starts animations, binds buttons).
 *
 * Types:
 *   scale     — words on a scale (certainty, obligation, politeness…), a marker slides to the active word
 *               { type:'scale', title, from, to, gradient?, stops:[{ label, note? }], active?:[label], caption? }
 *   timeline  — past / now / future axis with spans, points, repeated dots and arrows
 *               { type:'timeline', title, now?:0-100, axis?:[left, now, right],
 *                 marks:[{ kind:'span'|'dots'|'point'|'arrow', from?, to?, at?, label, tone?, tag? }], caption? }
 *               tag: what the mark is (a tense or a form, e.g. 'Past Simple') — shown as a chip before the
 *                    label, so it is clear which tense each example on a shared line belongs to
 *   transform — a sentence that rebuilds itself into another one (word order, backshift…)
 *               { type:'transform', title, fromLabel, toLabel, from:[token], to:[token], caption? }
 *               token: 'word' or { t:'word', k?:'unique key', hl?:true }
 *   nested    — boxes inside boxes, from the widest to the most precise (in > on > at)
 *               { type:'nested', title, layers:[{ label, note, example? }], active?:label, caption? }
 *
 * Every visual is a <figure data-visual="<type>"> with a text alternative,
 * and every animation is skipped when the user prefers reduced motion.
 */
(function (EP) {
    'use strict';

    const esc = EP.util.escape;
    const reducedMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    // Full class names only (never concatenated) so Tailwind can find them.
    const TONES = {
        emerald: { bar: 'bg-emerald-500', dot: 'bg-emerald-500 ring-emerald-200 dark:ring-emerald-900', text: 'text-emerald-700 dark:text-emerald-300', box: 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-700 dark:bg-emerald-950/40' },
        violet: { bar: 'bg-violet-500', dot: 'bg-violet-500 ring-violet-200 dark:ring-violet-900', text: 'text-violet-700 dark:text-violet-300', box: 'border-violet-300 bg-violet-50/70 dark:border-violet-700 dark:bg-violet-950/40' },
        sky: { bar: 'bg-sky-500', dot: 'bg-sky-500 ring-sky-200 dark:ring-sky-900', text: 'text-sky-700 dark:text-sky-300', box: 'border-sky-300 bg-sky-50/70 dark:border-sky-700 dark:bg-sky-950/40' },
        amber: { bar: 'bg-amber-500', dot: 'bg-amber-500 ring-amber-200 dark:ring-amber-900', text: 'text-amber-700 dark:text-amber-300', box: 'border-amber-300 bg-amber-50/70 dark:border-amber-700 dark:bg-amber-950/40' },
        rose: { bar: 'bg-rose-500', dot: 'bg-rose-500 ring-rose-200 dark:ring-rose-900', text: 'text-rose-700 dark:text-rose-300', box: 'border-rose-300 bg-rose-50/70 dark:border-rose-700 dark:bg-rose-950/40' }
    };
    const tone = name => TONES[name] || TONES.sky;

    const GRADIENTS = {
        certainty: 'bg-gradient-to-r from-rose-300 via-amber-300 to-emerald-400 dark:from-rose-700 dark:via-amber-600 dark:to-emerald-600',
        strength: 'bg-gradient-to-r from-sky-200 via-violet-300 to-rose-400 dark:from-sky-800 dark:via-violet-700 dark:to-rose-600',
        politeness: 'bg-gradient-to-r from-slate-200 via-sky-300 to-indigo-500 dark:from-slate-700 dark:via-sky-700 dark:to-indigo-500',
        reality: 'bg-gradient-to-r from-emerald-400 via-amber-300 to-rose-400 dark:from-emerald-600 dark:via-amber-600 dark:to-rose-700',
        time: 'bg-gradient-to-r from-amber-200 via-violet-300 to-sky-400 dark:from-amber-700 dark:via-violet-700 dark:to-sky-600'
    };
    const GRID_COLS = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4', 5: 'grid-cols-5', 6: 'grid-cols-6' };

    const FIGURE = 'rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/60 p-3.5 sm:p-4 space-y-3';

    function head(spec) {
        return `<figcaption class="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">🧠 ${esc(spec.title)}</figcaption>`;
    }
    function caption(spec) {
        return spec.caption ? `<p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">${esc(spec.caption)}</p>` : '';
    }
    const tokenText = tok => (typeof tok === 'string' ? tok : tok.t);
    const tokenKey = tok => (typeof tok === 'string' ? tok : (tok.k || tok.t));

    // ---------------------------------------------------------------- scale
    function scale(spec) {
        const n = spec.stops.length;
        const active = spec.active || [];
        const pos = i => ((i + 0.5) / n) * 100;
        const activeIdx = spec.stops.map((s, i) => (active.includes(s.label) ? i : -1)).filter(i => i >= 0);
        // The marker points at one place: one word or neighbouring words. Words far apart are only highlighted.
        const together = activeIdx.length && activeIdx[activeIdx.length - 1] - activeIdx[0] === activeIdx.length - 1;
        const target = together ? activeIdx.reduce((a, i) => a + pos(i), 0) / activeIdx.length : null;
        const alt = `${spec.title}: ${spec.from} → ${spec.to}. ${spec.stops.map(s => s.label + (s.note ? ` (${s.note})` : '')).join(', ')}.` +
            (activeIdx.length ? ` Тут: ${activeIdx.map(i => spec.stops[i].label).join(', ')}.` : '');
        return `
            <figure class="${FIGURE}" data-visual="scale" data-testid="visual-scale" role="group" aria-label="${esc(alt)}">
                ${head(spec)}
                <div class="relative py-1.5" aria-hidden="true">
                    <div class="h-3 rounded-full ${GRADIENTS[spec.gradient] || GRADIENTS.certainty}"></div>
                    ${spec.stops.map((s, i) => `<span class="absolute top-1/2 w-1 h-4 -mt-2 -ml-0.5 rounded bg-white/90 dark:bg-slate-900/80" style="left:${pos(i)}%"></span>`).join('')}
                    ${target === null ? '' : `<span data-ref="marker" data-target="${target}" class="absolute top-1/2 w-6 h-6 -mt-3 -ml-3 rounded-full bg-white border-4 border-indigo-600 dark:border-indigo-400 shadow-md" style="left:${reducedMotion() ? target : 0}%"></span>`}
                </div>
                <div class="grid ${GRID_COLS[n] || 'grid-cols-5'} gap-1 text-center">
                    ${spec.stops.map(s => {
                        const on = active.includes(s.label);
                        const cls = on
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : (active.length ? 'text-slate-500 dark:text-slate-400' : 'text-slate-700 dark:text-slate-200');
                        return `
                        <div class="rounded-lg px-0.5 py-1 ${cls}" ${on ? 'data-active="true"' : ''} data-testid="visual-scale-stop">
                            <div class="font-mono text-[11px] sm:text-xs font-bold leading-tight break-words">${esc(s.label)}</div>
                            ${s.note ? `<div class="text-[10px] sm:text-[11px] leading-tight opacity-80 mt-0.5">${esc(s.note)}</div>` : ''}
                        </div>`;
                    }).join('')}
                </div>
                <div class="flex justify-between gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400" aria-hidden="true">
                    <span>← ${esc(spec.from)}</span><span class="text-right">${esc(spec.to)} →</span>
                </div>
                ${caption(spec)}
            </figure>`;
    }

    // ---------------------------------------------------------------- timeline
    function mark(m, i) {
        const t = tone(m.tone);
        const delay = `animation-delay:${i * 180}ms`;
        const from = m.from !== undefined ? m.from : m.at;
        const to = m.to !== undefined ? m.to : m.at;
        // The label starts above the mark; near the right edge it is pulled left so it still fits.
        const labelLeft = Math.min(from, 58);
        let shape = '';
        if (m.kind === 'span') {
            shape = `<span class="ep-grow absolute top-[3px] h-2.5 rounded-full ${t.bar}" style="left:${from}%;width:${to - from}%;${delay}"></span>`;
        } else if (m.kind === 'dots') {
            const count = Math.max(3, Math.round((to - from) / 9));
            shape = Array.from({ length: count }, (_, k) => {
                const x = from + ((to - from) * k) / (count - 1);
                return `<span class="ep-pop absolute top-0.5 w-3 h-3 -ml-1.5 rounded-full ${t.bar}" style="left:${x}%;animation-delay:${i * 180 + k * 70}ms"></span>`;
            }).join('');
        } else if (m.kind === 'arrow') {
            shape = `<span class="ep-grow absolute top-1.5 h-1 rounded-full ${t.bar}" style="left:${from}%;width:${to - from}%;${delay}"></span>
                     <span class="ep-pop absolute -top-px -ml-1.5 text-sm leading-none ${t.text}" style="left:${to}%;animation-delay:${i * 180 + 400}ms">▶</span>`;
        } else {
            shape = `<span class="ep-pop absolute top-0 w-4 h-4 -ml-2 rounded-full ring-4 ${t.dot}" style="left:${from}%;${delay}"></span>`;
        }
        return `
            <div data-testid="visual-timeline-mark">
                <div class="text-[11px] sm:text-xs font-semibold leading-tight mb-1 ${t.text}" style="margin-left:${labelLeft}%">${m.tag
                    ? `<span data-testid="visual-timeline-tag" class="inline-block mr-1 mb-0.5 px-1.5 py-px rounded-md border text-[10px] sm:text-[11px] font-extrabold whitespace-nowrap ${t.box}">${esc(m.tag)}</span>`
                    : ''}${esc(m.label)}</div>
                <div class="relative h-4">${shape}</div>
            </div>`;
    }

    function timeline(spec) {
        const now = spec.now !== undefined ? spec.now : 50;
        const axis = spec.axis || ['Минуле', 'Зараз', 'Майбутнє'];
        const alt = `${spec.title}: ${spec.marks.map(m => (m.tag ? `${m.tag} — ${m.label}` : m.label)).join('; ')}.`;
        return `
            <figure class="${FIGURE}" data-visual="timeline" data-testid="visual-timeline" role="group" aria-label="${esc(alt)}">
                ${head(spec)}
                <div aria-hidden="true">
                    <div class="relative">
                        <span class="absolute inset-y-0 border-l-2 border-dashed border-indigo-400/80 dark:border-indigo-500/70" style="left:${now}%"></span>
                        <div class="relative space-y-2 pt-1">${spec.marks.map(mark).join('')}</div>
                        <div class="relative mt-1 h-0.5 bg-slate-300 dark:bg-slate-600 rounded"></div>
                    </div>
                    <div class="relative h-5 mt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        <span class="absolute left-0">${esc(axis[0])}</span>
                        <span class="absolute -translate-x-1/2 text-indigo-600 dark:text-indigo-400" style="left:${now}%">${esc(axis[1])}</span>
                        <span class="absolute right-0">${esc(axis[2])}</span>
                    </div>
                </div>
                ${caption(spec)}
            </figure>`;
    }

    // ---------------------------------------------------------------- transform
    const TOKEN = 'inline-block px-2 py-1 rounded-lg text-sm sm:text-base font-semibold border';
    const TOKEN_PLAIN = `${TOKEN} bg-slate-50 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700`;
    const TOKEN_HL = `${TOKEN} bg-indigo-600 text-white border-indigo-600 shadow-sm`;

    function tokenHtml(tok) {
        const hl = typeof tok !== 'string' && tok.hl;
        return `<span data-k="${esc(tokenKey(tok))}" class="${hl ? TOKEN_HL : TOKEN_PLAIN}">${esc(tokenText(tok))}</span>`;
    }

    function transform(spec) {
        const sentence = list => list.map(tokenText).join(' ');
        const alt = `${spec.fromLabel}: ${sentence(spec.from)} → ${spec.toLabel}: ${sentence(spec.to)}`;
        return `
            <figure class="${FIGURE}" data-visual="transform" data-testid="visual-transform" data-state="from" role="group" aria-label="${esc(alt)}">
                ${head(spec)}
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <span data-ref="label" data-testid="visual-transform-label" class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">${esc(spec.fromLabel)}</span>
                    <button type="button" data-ref="play" data-testid="visual-transform-play" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors">▶ ${esc(spec.toLabel)}</button>
                </div>
                <div data-ref="row" data-testid="visual-transform-row" class="flex flex-wrap gap-1.5 min-h-[2.5rem]" aria-live="polite">${spec.from.map(tokenHtml).join('')}</div>
                ${caption(spec)}
            </figure>`;
    }

    /** Rebuilds the token row in the order of `tokens`, animating words from their old place (FLIP). */
    function playTransform(fig, spec, toTarget) {
        const row = fig.querySelector('[data-ref="row"]');
        const tokens = toTarget ? spec.to : spec.from;
        const old = new Map([...row.children].map(el => [el.dataset.k, el]));
        const first = new Map([...old].map(([k, el]) => [k, el.getBoundingClientRect()]));
        const animate = !reducedMotion();

        const els = tokens.map(tok => {
            const k = tokenKey(tok);
            const hl = typeof tok !== 'string' && tok.hl;
            let el = old.get(k);
            if (el) {
                old.delete(k);
                el.textContent = tokenText(tok);
                el.className = hl ? TOKEN_HL : TOKEN_PLAIN;
            } else {
                el = document.createElement('span');
                el.dataset.k = k;
                el.textContent = tokenText(tok);
                el.className = `${hl ? TOKEN_HL : TOKEN_PLAIN}${animate ? ' ep-pop' : ''}`;
            }
            return el;
        });
        row.replaceChildren(...els);

        if (animate) {
            els.forEach(el => {
                const f = first.get(el.dataset.k);
                if (!f) return;
                const l = el.getBoundingClientRect();
                const dx = f.left - l.left;
                const dy = f.top - l.top;
                if (!dx && !dy) return;
                el.style.transition = 'none';
                el.style.transform = `translate(${dx}px, ${dy}px)`;
                requestAnimationFrame(() => requestAnimationFrame(() => {
                    el.style.transition = 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)';
                    el.style.transform = '';
                }));
            });
        }

        fig.dataset.state = toTarget ? 'to' : 'from';
        fig.querySelector('[data-ref="label"]').textContent = toTarget ? spec.toLabel : spec.fromLabel;
        fig.querySelector('[data-ref="play"]').textContent = toTarget ? `↺ ${spec.fromLabel}` : `▶ ${spec.toLabel}`;
    }

    // ---------------------------------------------------------------- nested
    const LAYER_TONES = ['sky', 'violet', 'amber', 'emerald', 'rose'];

    function nested(spec) {
        const alt = `${spec.title}: ${spec.layers.map(l => `${l.label} — ${l.note}`).join(' ⊃ ')}.`;
        const layer = i => {
            if (i >= spec.layers.length) return '';
            const l = spec.layers[i];
            const t = tone(LAYER_TONES[i % LAYER_TONES.length]);
            const on = spec.active === l.label;
            return `
                <div class="ep-pop rounded-2xl border-2 p-2.5 sm:p-3 space-y-2 ${t.box} ${on ? 'ring-4 ring-indigo-500/70' : ''}" style="animation-delay:${i * 160}ms" ${on ? 'data-active="true"' : ''} data-testid="visual-nested-layer">
                    <div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span class="font-mono font-extrabold text-sm sm:text-base ${t.text}">${esc(l.label)}</span>
                        <span class="text-xs text-slate-600 dark:text-slate-300">${esc(l.note)}</span>
                        ${l.example ? `<span class="text-xs font-mono text-slate-500 dark:text-slate-400">· ${esc(l.example)}</span>` : ''}
                    </div>
                    ${layer(i + 1)}
                </div>`;
        };
        return `
            <figure class="${FIGURE}" data-visual="nested" data-testid="visual-nested" role="group" aria-label="${esc(alt)}">
                ${head(spec)}
                ${layer(0)}
                ${caption(spec)}
            </figure>`;
    }

    // ---------------------------------------------------------------- API
    const RENDERERS = { scale, timeline, transform, nested };

    EP.visuals = {
        TYPES: Object.keys(RENDERERS),
        GRADIENTS: Object.keys(GRADIENTS),
        MARK_KINDS: ['span', 'dots', 'point', 'arrow'],
        tokenKey,

        /** HTML for one visual or a list of them ('' when there is none). */
        render(spec) {
            if (!spec) return '';
            const list = Array.isArray(spec) ? spec : [spec];
            return list.map(s => (RENDERERS[s.type] ? RENDERERS[s.type](s) : '')).join('');
        },

        /**
         * Starts animations and binds controls of every visual inside `root`.
         * `specs` must list the same visuals, in the same order, as the HTML rendered from them.
         */
        mount(root, specs) {
            if (!root || !specs) return;
            const list = Array.isArray(specs) ? specs : [specs];
            const figs = root.querySelectorAll('figure[data-visual]');
            figs.forEach((fig, i) => {
                const spec = list[i];
                if (!spec) return;
                if (spec.type === 'scale') {
                    const m = fig.querySelector('[data-ref="marker"]');
                    if (m && !reducedMotion()) {
                        m.style.transition = 'left 0.9s cubic-bezier(0.22, 1, 0.36, 1)';
                        requestAnimationFrame(() => requestAnimationFrame(() => { m.style.left = `${m.dataset.target}%`; }));
                    }
                } else if (spec.type === 'transform') {
                    fig.querySelector('[data-ref="play"]').addEventListener('click', () => {
                        playTransform(fig, spec, fig.dataset.state !== 'to');
                    });
                }
            });
        }
    };
})(window.EP);
