/**
 * "Tense map" module: tense picker + SVG timeline + explanation card.
 *
 * Data (topic.timeline):
 *   intro: { label, html }
 *   cheatSheet?: { buttonLabel, title, formulas: [{ tone: 'perfect'|'continuous', title, description, formula }] }
 *   selectorLabel, legend: { perfect, continuous }
 *   steps?: { perfect: [3 labels], continuous: [3 labels] }  — animation step labels (defaults provided)
 *   items: [{ id, name, shortTime, category: 'perfect'|'continuous', badgeText, essence, nuance,
 *             formula, markers[], scenarioTag, exampleEn (HTML), exampleUa, exampleWhy,
 *             steps?: [3 labels]  — this tense's own step labels (the 3rd step names its moment:
 *                                   now / a past moment / a future moment); overrides topic steps
 *             timeline: { startX, anchorX, startLabel, anchorLabel, subNote } }]
 */
(function (EP) {
    'use strict';

    const esc = EP.util.escape;

    const TONES = {
        perfect: {
            dot: 'bg-emerald-500',
            badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300',
            card: 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200/70 dark:border-emerald-800/50',
            title: 'text-emerald-800 dark:text-emerald-300',
            code: 'border-emerald-200 dark:border-emerald-800/60'
        },
        continuous: {
            dot: 'bg-amber-500',
            badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300',
            card: 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200/70 dark:border-amber-800/50',
            title: 'text-amber-800 dark:text-amber-300',
            code: 'border-amber-200 dark:border-amber-800/60'
        }
    };

    const BTN_BASE = 'text-left p-3.5 rounded-2xl transition-all duration-200 flex flex-col justify-between gap-1.5';
    const BTN_ACTIVE = `${BTN_BASE} border-2 bg-indigo-50/70 dark:bg-indigo-950/50 border-indigo-600 dark:border-indigo-500 shadow-sm scale-[1.01]`;
    const BTN_IDLE = `${BTN_BASE} border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-slate-700 opacity-85 hover:opacity-100`;

    function template(data) {
        const cheat = data.cheatSheet;
        return `
            <div class="bg-gradient-to-r from-indigo-50 via-violet-50 to-purple-50 dark:from-indigo-950/50 dark:via-violet-950/40 dark:to-slate-900 border border-indigo-100 dark:border-indigo-900/50 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div class="space-y-1">
                    <div class="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        <span>${esc(data.intro.label)}</span>
                    </div>
                    <div data-testid="intro-text" class="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed space-y-2.5">${EP.util.blocks(data.intro.html)}</div>
                </div>
                ${cheat ? `
                <button type="button" data-action="toggle-cheat" data-testid="cheat-toggle"
                    class="shrink-0 text-xs font-semibold px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 transition-colors shadow-sm">
                    ${esc(cheat.buttonLabel)}
                </button>` : ''}
            </div>

            ${cheat ? `
            <div data-ref="cheat" data-testid="cheat-sheet" class="hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm animate-pop">
                <div class="flex justify-between items-center mb-3">
                    <h3 class="font-bold text-sm text-slate-900 dark:text-white">${esc(cheat.title)}</h3>
                    <button type="button" data-action="toggle-cheat" class="text-slate-400 hover:text-slate-600 text-sm">✕ Закрити</button>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    ${cheat.formulas.map(f => {
                        const t = TONES[f.tone] || TONES.perfect;
                        return `
                        <div class="p-3.5 rounded-xl border ${t.card}">
                            <div class="font-bold ${t.title} mb-1">${esc(f.title)}</div>
                            <p class="text-slate-600 dark:text-slate-300 text-xs mb-2">${f.description}</p>
                            <div class="font-mono text-xs bg-white dark:bg-slate-900 p-2 rounded-lg border ${t.code}">${f.formula}</div>
                        </div>`;
                    }).join('')}
                </div>
            </div>` : ''}

            <div class="space-y-3">
                <div class="flex items-center justify-between">
                    <span class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">${esc(data.selectorLabel)}</span>
                    <div class="hidden sm:flex items-center gap-4 text-xs text-slate-500">
                        <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full ${TONES.perfect.dot}"></span> ${esc(data.legend.perfect)}</span>
                        <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full ${TONES.continuous.dot}"></span> ${esc(data.legend.continuous)}</span>
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5" data-testid="tense-selector">
                    ${data.items.map(t => `
                        <button type="button" data-action="select" data-id="${esc(t.id)}" data-testid="tense-btn-${esc(t.id)}" aria-controls="ep-timeline-panel" class="${BTN_IDLE}">
                            <div class="flex items-center justify-between w-full">
                                <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">${esc(t.shortTime)}</span>
                                <span class="w-2.5 h-2.5 rounded-full ${(TONES[t.category] || TONES.perfect).dot}"></span>
                            </div>
                            <div class="font-bold text-sm sm:text-base text-slate-900 dark:text-white leading-tight">${esc(t.name)}</div>
                            <div class="text-xs text-slate-500 dark:text-slate-400 truncate">${esc(t.badgeText)}</div>
                        </button>`).join('')}
                </div>
            </div>

            <div data-ref="panel" id="ep-timeline-panel" data-testid="timeline-panel" role="region" aria-live="polite" class="col-span-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-sm overflow-hidden">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div class="flex items-center gap-2">
                        <span data-ref="badge" data-testid="timeline-badge" class="px-2.5 py-1 rounded-lg text-xs font-bold"></span>
                        <span data-ref="typeLabel" class="text-xs font-medium text-slate-500 dark:text-slate-400"></span>
                    </div>
                    <button type="button" data-action="replay"
                        class="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 px-2.5 py-1.5 rounded-lg transition-colors">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                        Повторити анімацію
                    </button>
                </div>

                <ol data-ref="steps" data-testid="timeline-steps" class="flex flex-wrap items-center gap-1.5 mb-3" aria-label="Кроки схеми"></ol>

                <div class="relative w-full bg-slate-50/80 dark:bg-slate-950/70 rounded-2xl border border-slate-100 dark:border-slate-800/80 p-2 sm:p-4">
                    ${svgFrame()}
                </div>

                <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <div class="lg:col-span-7 space-y-4">
                        <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
                            <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">Коли вживати (простою мовою):</div>
                            <p data-ref="essence" data-testid="tense-essence" class="text-base sm:text-lg font-semibold text-slate-900 dark:text-white leading-snug"></p>
                            <p data-ref="nuance" class="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed"></p>
                        </div>
                        <div class="flex flex-col sm:flex-row gap-3">
                            <div class="flex-1 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                                <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Формула побудови:</div>
                                <div data-ref="formula" data-testid="tense-formula" class="font-mono text-sm font-bold text-slate-800 dark:text-slate-100"></div>
                            </div>
                            <div class="flex-1 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                                <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Слова-тригери:</div>
                                <div data-ref="markers" class="flex flex-wrap gap-1.5"></div>
                            </div>
                        </div>
                    </div>

                    <div class="lg:col-span-5 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 dark:from-slate-800 dark:to-slate-900 text-white shadow-md space-y-3">
                        <div class="flex items-center justify-between">
                            <span class="text-xs font-bold uppercase tracking-wider text-indigo-300">💬 Живий приклад</span>
                            <span data-ref="scenarioTag" class="text-[11px] px-2 py-0.5 rounded-md bg-white/10 text-slate-200"></span>
                        </div>
                        <p data-ref="exampleEn" class="text-base sm:text-lg font-semibold leading-snug text-white"></p>
                        <p data-ref="exampleUa" class="text-sm text-slate-300 italic border-l-2 border-indigo-400 pl-3"></p>
                        <div class="pt-2 border-t border-white/10">
                            <div class="text-[11px] font-bold text-emerald-300 uppercase mb-0.5">Чому саме цей час?</div>
                            <p data-ref="exampleWhy" class="text-xs text-slate-300 leading-relaxed"></p>
                        </div>
                    </div>
                </div>
            </div>`;
    }

    function svgFrame() {
        return `
            <svg viewBox="0 0 800 220" class="w-full h-auto max-h-[240px] select-none overflow-visible" data-testid="timeline-svg">
                <defs>
                    <linearGradient id="durationGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.25" />
                        <stop offset="100%" stop-color="#f59e0b" stop-opacity="0.95" />
                    </linearGradient>
                    <linearGradient id="perfectBridgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stop-color="#10b981" stop-opacity="0.2" />
                        <stop offset="100%" stop-color="#10b981" stop-opacity="0.9" />
                    </linearGradient>
                </defs>
                <rect x="20" y="20" width="350" height="150" rx="12" class="fill-slate-200/35 dark:fill-slate-800/25" />
                <rect x="430" y="20" width="350" height="150" rx="12" class="fill-indigo-100/25 dark:fill-indigo-950/20" />
                <text x="195" y="42" text-anchor="middle" class="fill-slate-400 dark:fill-slate-500 text-[11px] font-bold tracking-widest uppercase">МИНУЛЕ (PAST)</text>
                <text x="605" y="42" text-anchor="middle" class="fill-indigo-400 dark:fill-indigo-500 text-[11px] font-bold tracking-widest uppercase">МАЙБУТНЄ (FUTURE)</text>
                <line x1="30" y1="120" x2="770" y2="120" stroke-width="3" stroke-linecap="round" class="stroke-slate-300 dark:stroke-slate-700" />
                <polygon points="775,120 763,114 763,126" class="fill-slate-300 dark:fill-slate-700" />
                <line x1="400" y1="22" x2="400" y2="175" stroke-width="2.5" stroke-dasharray="5,5" class="stroke-indigo-500 dark:stroke-indigo-400" />
                <rect x="366" y="178" width="68" height="24" rx="8" class="fill-indigo-600 dark:fill-indigo-500" />
                <text x="400" y="194" text-anchor="middle" class="fill-white text-[11px] font-extrabold tracking-wider">ЗАРАЗ</text>
                <g data-ref="svgLayer"></g>
            </svg>`;
    }

    // ---------------------------------------------------------------
    // Timeline animation: reveals the MEANING of a tense step by step.
    //   Perfect:    ① action point → ② bridge is drawn to the anchor → ③ result at the anchor
    //   Continuous: ① process starts → ② bar grows to the anchor → ③ "still going" at the anchor
    // ---------------------------------------------------------------
    const DEFAULT_STEPS = {
        perfect: ['Дія відбулась', 'Місток до моменту', 'Результат на момент'],
        continuous: ['Процес стартував', 'Триває без перерви', 'Досі триває на момент']
    };

    // Phase timing (ms from start). ~2.6 s in total: long enough to follow along.
    const T = {
        start: 0,       // ① start point appears
        link: 650,      // ② bridge / bar starts growing
        linkDur: 1300,
        anchor: 2000,   // ③ anchor and its label appear
        note: 2400      // bottom hint
    };

    const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
    const POP = [
        { opacity: 0, transform: 'scale(0.4)' },
        { opacity: 1, transform: 'scale(1.15)', offset: 0.7 },
        { opacity: 1, transform: 'scale(1)' }
    ];
    const FADE_UP = [
        { opacity: 0, transform: 'translateY(6px)' },
        { opacity: 1, transform: 'translateY(0)' }
    ];
    const FADE_DOWN = [
        { opacity: 0, transform: 'translateY(-8px)' },
        { opacity: 1, transform: 'translateY(0)' }
    ];

    const STEP_BASE = 'px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors duration-300 flex items-center gap-1';
    const STEP_STATE = {
        pending: 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500',
        perfect: { active: 'bg-emerald-600 text-white shadow-sm', done: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300' },
        continuous: { active: 'bg-amber-500 text-white shadow-sm', done: 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300' }
    };

    // Full class names (never concatenated) so both the Tailwind CDN and a future CSS build can find them.
    const SVG_COLORS = {
        perfect: {
            anchorLine: 'stroke-emerald-500/70', startDot: 'fill-emerald-500', ping: 'fill-emerald-500/25',
            anchorDot: 'fill-emerald-600', label: 'fill-emerald-600'
        },
        continuous: {
            anchorLine: 'stroke-amber-500/70', startDot: 'fill-amber-500', ping: 'fill-amber-500/25',
            anchorDot: 'fill-amber-500', label: 'fill-amber-600'
        }
    };

    const prefersReducedMotion = () =>
        !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    /** SVG markup in its final state; the animation only reveals it step by step. */
    function timelineMarkup(tense) {
        const { startX, anchorX, startLabel, anchorLabel, subNote } = tense.timeline;
        const isPerfect = tense.category === 'perfect';
        const c = SVG_COLORS[tense.category] || SVG_COLORS.perfect;

        // When the anchor is not NOW, draw a separate vertical line for the reference moment.
        const anchorLine = anchorX !== 400 ? `
            <line data-anim="anchor-line" x1="${anchorX}" y1="50" x2="${anchorX}" y2="170" stroke-width="2" stroke-dasharray="4,4"
                  class="${c.anchorLine}" />` : '';

        const startGroup = `
            <g data-anim="start" style="transform-box: fill-box; transform-origin: center;">
                <circle cx="${startX}" cy="120" r="8" class="${c.startDot} stroke-white dark:stroke-slate-900" stroke-width="3" />
            </g>
            <g data-anim="start-label">
                <rect x="${startX - 75}" y="136" width="150" height="24" rx="6" class="fill-slate-800 dark:fill-slate-700" />
                <text x="${startX}" y="152" text-anchor="middle" class="fill-white text-[11px] font-semibold">${esc(startLabel)}</text>
            </g>`;

        const anchorGroup = `
            <circle data-anim="anchor-ping" cx="${anchorX}" cy="120" r="12" class="${c.ping} animate-ping" style="transform-origin: ${anchorX}px 120px;" />
            <g data-anim="anchor" style="transform-box: fill-box; transform-origin: center;">
                <circle cx="${anchorX}" cy="120" r="${isPerfect ? 9 : 10}" class="${c.anchorDot} stroke-white dark:stroke-slate-900" stroke-width="3" />
            </g>
            <g data-anim="anchor-label">
                <rect x="${anchorX - (isPerfect ? 85 : 95)}" y="58" width="${isPerfect ? 170 : 190}" height="28" rx="8" class="${c.label}" />
                <text x="${anchorX}" y="76" text-anchor="middle" class="fill-white text-[11px] font-bold">${isPerfect ? '✓' : '⏳'} ${esc(anchorLabel)}</text>
            </g>
            <text data-anim="note" x="400" y="214" text-anchor="middle" class="fill-slate-500 dark:fill-slate-400 text-[11px] font-medium">${esc(subNote)}</text>`;

        if (isPerfect) {
            const midX = (startX + anchorX) / 2;
            return `
                ${anchorLine}
                <path data-anim="bridge" d="M ${startX} 120 Q ${midX} 62 ${anchorX} 120" fill="none"
                      stroke="url(#perfectBridgeGrad)" stroke-width="4" stroke-linecap="round" />
                <circle data-anim="traveller" cx="${startX}" cy="120" r="5" class="fill-emerald-500" opacity="0" />
                ${startGroup}
                ${anchorGroup}`;
        }

        return `
            ${anchorLine}
            <rect data-anim="bar" x="${startX}" y="112" width="${anchorX - startX}" height="16" rx="8" fill="url(#durationGrad)"
                  style="transform-box: fill-box; transform-origin: left center;" />
            <line data-anim="flow" x1="${startX + 8}" y1="120" x2="${anchorX - 8}" y2="120"
                  stroke="#ffffff" stroke-width="2.5" stroke-dasharray="6,6" class="animate-flow" opacity="0.85" />
            <circle data-anim="head" cx="${startX}" cy="120" r="6" class="fill-white stroke-amber-500" stroke-width="3" opacity="0" />
            ${startGroup}
            ${anchorGroup}`;
    }

    function renderSteps(list, tense, labels) {
        list.innerHTML = labels.map((label, i) => `
            <li data-step="${i}" data-state="pending" class="${STEP_BASE} ${STEP_STATE.pending}">
                <span class="opacity-80">${i + 1}</span><span>${esc(label)}</span>
            </li>${i < labels.length - 1 ? '<li aria-hidden="true" class="text-slate-300 dark:text-slate-600 text-xs">→</li>' : ''}`
        ).join('');
    }

    function setStep(list, tense, activeIndex) {
        const tone = STEP_STATE[tense.category] || STEP_STATE.perfect;
        list.querySelectorAll('[data-step]').forEach(li => {
            const i = Number(li.dataset.step);
            const state = i < activeIndex ? 'done' : i === activeIndex ? 'active' : 'pending';
            li.dataset.state = state;
            li.className = `${STEP_BASE} ${state === 'pending' ? STEP_STATE.pending : tone[state]}`;
            if (state === 'active') li.setAttribute('aria-current', 'step');
            else li.removeAttribute('aria-current');
        });
    }

    /**
     * Draws the timeline and plays the step-by-step animation.
     * Returns a stop function (called before the next draw).
     */
    function drawTimeline(layer, stepsList, tense, stepLabels) {
        const labels = tense.steps || stepLabels || DEFAULT_STEPS[tense.category] || DEFAULT_STEPS.perfect;
        layer.innerHTML = timelineMarkup(tense);
        renderSteps(stepsList, tense, labels);

        const el = name => layer.querySelector(`[data-anim="${name}"]`);
        const timers = [];
        const animations = [];
        let rafId = 0;

        const stop = () => {
            timers.forEach(clearTimeout);
            cancelAnimationFrame(rafId);
            animations.forEach(a => a.cancel());
        };

        const reduced = prefersReducedMotion() || typeof Element.prototype.animate !== 'function';
        if (reduced) {
            setStep(stepsList, tense, labels.length); // all steps done, diagram in its final state
            return stop;
        }

        const play = (node, keyframes, delay, duration, easing = EASE) => {
            if (!node) return;
            animations.push(node.animate(keyframes, { delay, duration, easing, fill: 'both' }));
        };
        const at = (ms, fn) => timers.push(setTimeout(fn, ms));

        // ① start
        setStep(stepsList, tense, 0);
        play(el('start'), POP, T.start, 450);
        play(el('start-label'), FADE_UP, T.start + 150, 400);
        play(el('anchor-line'), [{ opacity: 0 }, { opacity: 1 }], T.start, 500, 'ease-out');

        // ② link: bridge or duration bar
        at(T.link, () => setStep(stepsList, tense, 1));

        if (tense.category === 'perfect') {
            const bridge = el('bridge');
            const traveller = el('traveller');
            const length = bridge.getTotalLength();
            bridge.style.strokeDasharray = `${length}`;
            play(bridge, [{ strokeDashoffset: length }, { strokeDashoffset: 0 }], T.link, T.linkDur);

            // A "result" dot travels along the bridge as it is drawn.
            const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
            const startedAt = performance.now() + T.link;
            const tick = now => {
                const t = Math.min(1, Math.max(0, (now - startedAt) / T.linkDur));
                if (t > 0) {
                    const p = bridge.getPointAtLength(length * ease(t));
                    traveller.setAttribute('cx', p.x);
                    traveller.setAttribute('cy', p.y);
                    traveller.setAttribute('opacity', t < 1 ? '1' : '0');
                }
                if (t < 1) rafId = requestAnimationFrame(tick);
            };
            rafId = requestAnimationFrame(tick);
        } else {
            const { startX, anchorX } = tense.timeline;
            play(el('bar'), [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], T.link, T.linkDur);
            play(el('head'),
                [{ opacity: 1, transform: 'translateX(0)' }, { opacity: 1, transform: `translateX(${anchorX - startX}px)`, offset: 0.98 }, { opacity: 0, transform: `translateX(${anchorX - startX}px)` }],
                T.link, T.linkDur + 60);
            // The flow inside the bar fades in once the bar has grown.
            play(el('flow'), [{ opacity: 0 }, { opacity: 0.85 }], T.link + T.linkDur - 150, 400, 'ease-out');
        }

        // ③ anchor
        at(T.anchor, () => setStep(stepsList, tense, 2));
        play(el('anchor'), POP, T.anchor, 500);
        play(el('anchor-ping'), [{ opacity: 0 }, { opacity: 1 }], T.anchor + 200, 300, 'ease-out');
        play(el('anchor-label'), FADE_DOWN, T.anchor + 100, 450);
        play(el('note'), [{ opacity: 0 }, { opacity: 1 }], T.note, 500, 'ease-out');

        // At the end every step is marked done.
        at(T.note + 300, () => setStep(stepsList, tense, labels.length));

        return stop;
    }

    EP.registerModule('timeline', {
        tabLabel: '🗺️ Візуальна карта',

        render(container, data) {
            container.innerHTML = template(data);
            const ref = name => container.querySelector(`[data-ref="${name}"]`);
            let currentId = null;
            let stopAnimation = () => {};

            const grid = container.querySelector('[data-testid="tense-selector"]');
            const buttons = () => grid.querySelectorAll('[data-action="select"]');
            const buttonOf = id => [...buttons()].find(b => b.dataset.id === id);
            // The diagram opens right under the row of the chosen tense: no scrolling down to find it.
            const place = () => currentId && EP.util.placeAfterRow(ref('panel'), buttons(), buttonOf(currentId));

            function select(id, { reveal = false } = {}) {
                const tense = data.items.find(t => t.id === id);
                if (!tense) return;
                currentId = id;
                const btn = buttonOf(id);
                const topBefore = btn.getBoundingClientRect().top;
                place();
                ref('panel').classList.remove('hidden');
                ref('panel').setAttribute('aria-label', tense.name);
                if (reveal) EP.util.revealBelow(btn, ref('panel'), topBefore);

                container.querySelectorAll('[data-action="select"]').forEach(btn => {
                    const active = btn.dataset.id === id;
                    btn.className = active ? BTN_ACTIVE : BTN_IDLE;
                    btn.setAttribute('aria-pressed', String(active));
                    btn.setAttribute('aria-expanded', String(active));
                });

                const tone = TONES[tense.category] || TONES.perfect;
                const badge = ref('badge');
                badge.textContent = tense.name;
                badge.className = `px-2.5 py-1 rounded-lg text-xs font-bold ${tone.badge}`;

                ref('typeLabel').textContent = `• ${tense.badgeText}`;
                ref('essence').textContent = tense.essence;
                ref('nuance').textContent = tense.nuance;
                ref('formula').textContent = tense.formula;
                ref('scenarioTag').textContent = tense.scenarioTag;
                ref('exampleEn').innerHTML = tense.exampleEn;
                ref('exampleUa').textContent = tense.exampleUa;
                ref('exampleWhy').textContent = tense.exampleWhy;
                ref('markers').innerHTML = tense.markers.map(m =>
                    `<span class="px-2 py-0.5 rounded-md text-xs font-mono font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700">${esc(m)}</span>`
                ).join('');

                stopAnimation();
                stopAnimation = drawTimeline(ref('svgLayer'), ref('steps'), tense, data.steps && data.steps[tense.category]);
            }

            container.addEventListener('click', e => {
                const el = e.target.closest('[data-action]');
                if (!el || !container.contains(el)) return;
                const action = el.dataset.action;
                if (action === 'select') {
                    // A second click on the open tense hides its diagram (like the overview cards).
                    if (el.dataset.id === currentId && !ref('panel').classList.contains('hidden')) collapse();
                    else select(el.dataset.id, { reveal: true });
                }
                if (action === 'replay' && currentId) select(currentId);
                if (action === 'toggle-cheat') ref('cheat').classList.toggle('hidden');
            });

            function collapse() {
                stopAnimation();
                ref('panel').classList.add('hidden');
                buttons().forEach(btn => {
                    btn.className = BTN_IDLE;
                    btn.setAttribute('aria-pressed', 'false');
                    btn.setAttribute('aria-expanded', 'false');
                });
            }

            select(data.items[0].id);
            EP.util.onWidthChange(grid, place);
        }
    });
})(window.EP);
