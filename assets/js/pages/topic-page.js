/**
 * Topic page: topic.html?id=<topic-id>#<tab>
 * Loads the topic data file from the registry, builds tabs from modules and renders them.
 */
(function (EP) {
    'use strict';

    const esc = EP.util.escape;

    const NAV_ACTIVE = 'px-4 py-1.5 whitespace-nowrap rounded-lg text-sm font-semibold transition-all bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm flex items-center gap-1.5';
    const NAV_IDLE = 'px-4 py-1.5 whitespace-nowrap rounded-lg text-sm font-semibold transition-all text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5';
    const MOB_ACTIVE = 'flex-1 py-2 px-3 rounded-xl text-xs font-semibold text-center whitespace-nowrap bg-indigo-600 text-white shadow-sm';
    const MOB_IDLE = 'flex-1 py-2 px-3 rounded-xl text-xs font-semibold text-center whitespace-nowrap bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';

    function showError(message) {
        document.getElementById('app-header').innerHTML = '';
        EP.renderHeader(document.getElementById('app-header'), { brandMain: 'English', brandAccent: 'Practice', homeHref: 'index.html' });
        document.getElementById('app-main').innerHTML = `
            <div class="max-w-lg mx-auto text-center space-y-4 py-16" data-testid="topic-error">
                <div class="text-4xl">🤔</div>
                <p class="text-lg font-semibold">${esc(message)}</p>
                <a href="index.html" class="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-sm">← До списку тем</a>
            </div>`;
    }

    function buildTabs(topic) {
        return topic.modules
            .filter(id => EP.modules[id] && topic[id])
            .map(id => {
                const mod = EP.modules[id];
                const data = topic[id];
                const label = data.tabLabel || mod.tabLabel;
                return {
                    id,
                    label,
                    mobileLabel: data.mobileLabel || label,
                    badge: mod.badge ? mod.badge(data) : null
                };
            });
    }

    function render(topic) {
        document.title = `${topic.title} — English Practice`;
        const tabs = buildTabs(topic);

        const navHtml = `
            <nav class="hidden md:flex items-center bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200/60 dark:border-slate-700/60" role="tablist" data-testid="tabs-desktop">
                ${tabs.map(t => `
                    <button type="button" role="tab" data-tab="${t.id}" data-testid="tab-${t.id}" class="${NAV_IDLE}">
                        ${esc(t.label)}
                        ${t.badge != null ? `<span class="hidden lg:inline px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">${esc(t.badge)}</span>` : ''}
                    </button>`).join('')}
            </nav>`;

        const mobileNavHtml = `
            <div class="md:hidden border-t border-slate-200 dark:border-slate-800 px-3 py-2 bg-white/95 dark:bg-slate-900/95 flex gap-1.5 overflow-x-auto no-scrollbar" role="tablist" data-testid="tabs-mobile">
                ${tabs.map(t => `
                    <button type="button" role="tab" data-tab="${t.id}" data-testid="mob-tab-${t.id}" class="${MOB_IDLE}">
                        ${esc(t.mobileLabel)}
                    </button>`).join('')}
            </div>`;

        const header = document.getElementById('app-header');
        EP.renderHeader(header, {
            brandMain: topic.brand ? topic.brand.main : topic.title,
            brandAccent: topic.brand ? topic.brand.accent : '',
            subtitle: topic.subtitle,
            homeHref: 'index.html',
            navHtml,
            mobileNavHtml
        });

        const main = document.getElementById('app-main');
        main.innerHTML = tabs.map(t =>
            `<section id="tab-${t.id}" data-testid="section-${t.id}" role="tabpanel" class="hidden space-y-6 animate-pop"></section>`
        ).join('');

        const ctx = {
            topicId: topic.id,
            onAnswer: (q, correct) => EP.progress.record(topic.id, q.id, correct)
        };
        tabs.forEach(t => EP.modules[t.id].render(document.getElementById(`tab-${t.id}`), topic[t.id], ctx));

        if (topic.footerTip) {
            document.getElementById('app-footer-tip').innerHTML = topic.footerTip;
        }

        function switchTab(tabId) {
            if (!tabs.some(t => t.id === tabId)) tabId = tabs[0].id;
            tabs.forEach(t => {
                const active = t.id === tabId;
                document.getElementById(`tab-${t.id}`).classList.toggle('hidden', !active);
                header.querySelectorAll(`[data-tab="${t.id}"]`).forEach(btn => {
                    const isMobile = btn.dataset.testid.startsWith('mob-');
                    btn.className = isMobile ? (active ? MOB_ACTIVE : MOB_IDLE) : (active ? NAV_ACTIVE : NAV_IDLE);
                    btn.setAttribute('aria-selected', String(active));
                });
            });
            EP.util.replayPop(document.getElementById(`tab-${tabId}`));
        }

        header.addEventListener('click', e => {
            const btn = e.target.closest('[data-tab]');
            if (!btn) return;
            // The hash makes each tab linkable: topic.html?id=...#trainer
            if (location.hash !== `#${btn.dataset.tab}`) history.replaceState(null, '', `#${btn.dataset.tab}`);
            switchTab(btn.dataset.tab);
        });
        window.addEventListener('hashchange', () => switchTab(location.hash.slice(1)));

        switchTab(location.hash.slice(1));
    }

    document.addEventListener('DOMContentLoaded', async () => {
        const id = new URLSearchParams(location.search).get('id');
        const entry = (EP.TOPIC_REGISTRY || []).find(t => t.id === id);

        if (!entry || entry.status !== 'ready' || !entry.file) {
            showError(id ? `Тему «${id}» не знайдено або вона ще в розробці.` : 'Тему не обрано.');
            return;
        }

        try {
            await EP.util.loadScript(entry.file);
        } catch (err) {
            showError(err.message);
            return;
        }

        const topic = EP.topics[id];
        if (!topic) {
            showError(`Файл ${entry.file} не зареєстрував тему «${id}».`);
            return;
        }
        render(topic);
    });
})(window.EP);
