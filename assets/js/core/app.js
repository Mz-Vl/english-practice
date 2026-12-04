/**
 * App core: EP namespace, topic and module registries, color theme, utilities.
 *
 * Deliberately no bundler and no ES modules: everything works both on GitHub Pages
 * and when the file is opened directly (file://).
 */
window.EP = window.EP || {};

(function (EP) {
    'use strict';

    // ---------------------------------------------------------------
    // Registries
    // ---------------------------------------------------------------
    EP.topics = {};
    EP.modules = {};

    /** Called from data/topics/<id>.js */
    EP.registerTopic = function (topic) {
        EP.topics[topic.id] = topic;
    };

    /**
     * A module is a tab type (timeline, versus, trainer, ...).
     * Contract: { tabLabel, mobileLabel?, badge?(data), render(container, data) }
     */
    EP.registerModule = function (id, mod) {
        EP.modules[id] = mod;
    };

    // ---------------------------------------------------------------
    // Color theme (light / dark)
    // ---------------------------------------------------------------
    const THEME_KEY = 'pm_theme'; // key kept from the first version so the saved choice is not lost

    EP.storage = {
        get(key) {
            try { return localStorage.getItem(key); } catch (e) { return null; }
        },
        set(key, value) {
            try { localStorage.setItem(key, value); } catch (e) { /* private mode, etc. */ }
        }
    };

    EP.theme = {
        init() {
            const saved = EP.storage.get(THEME_KEY);
            const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
            if (saved === 'dark' || (!saved && prefersDark)) {
                document.documentElement.classList.add('dark');
            }
        },
        toggle() {
            const isDark = document.documentElement.classList.toggle('dark');
            EP.storage.set(THEME_KEY, isDark ? 'dark' : 'light');
        }
    };

    // Apply the theme as early as possible to avoid a flash of the light theme.
    EP.theme.init();

    // ---------------------------------------------------------------
    // Utilities
    // ---------------------------------------------------------------
    EP.util = {
        /** Escapes text for HTML templates. */
        escape(str) {
            return String(str ?? '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        },

        /**
         * Explanation text as separate blocks, so ideas do not merge into one long paragraph.
         * `html` is a string (one block) or an array: plain items become <p>, items that already
         * are block markup (<div>, <ol>, <ul>, <p>, <table>) are inserted as they are.
         * Use inside a container with vertical spacing (e.g. space-y-2).
         */
        blocks(html) {
            const list = Array.isArray(html) ? html : [html];
            return list
                .filter(b => b != null && String(b).trim() !== '')
                .map(b => /^\s*<(div|p|ol|ul|table)[\s>]/i.test(b) ? b : `<p>${b}</p>`)
                .join('');
        },

        shuffle(arr) {
            const copy = [...arr];
            for (let i = copy.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [copy[i], copy[j]] = [copy[j], copy[i]];
            }
            return copy;
        },

        /** Loads a script dynamically (works on file:// too). */
        loadScript(src) {
            return new Promise((resolve, reject) => {
                const s = document.createElement('script');
                s.src = src;
                s.onload = () => resolve();
                s.onerror = () => reject(new Error(`Не вдалося завантажити ${src}`));
                document.head.appendChild(s);
            });
        },

        /** Restarts the element's pop-in CSS animation. */
        replayPop(el) {
            el.classList.remove('animate-pop');
            void el.offsetWidth;
            el.classList.add('animate-pop');
        }
    };

    // ---------------------------------------------------------------
    // Shared page header
    // ---------------------------------------------------------------
    const LOGO_SVG = `
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>`;

    const THEME_BTN = `
        <button type="button" data-action="toggle-theme" data-testid="theme-toggle" aria-label="Змінити тему"
            class="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
            <svg class="w-5 h-5 hidden dark:block text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
            </svg>
            <svg class="w-5 h-5 block dark:hidden text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
            </svg>
        </button>`;

    /**
     * @param {HTMLElement} el
     * @param {{ brandMain: string, brandAccent?: string, subtitle?: string, homeHref?: string, navHtml?: string, mobileNavHtml?: string }} opts
     */
    EP.renderHeader = function (el, opts) {
        const esc = EP.util.escape;
        const brand = `${esc(opts.brandMain)}${opts.brandAccent ? ` <span class="text-indigo-600 dark:text-indigo-400">${esc(opts.brandAccent)}</span>` : ''}`;
        const logo = `
            <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-500/20">${LOGO_SVG}</div>`;

        el.className = 'sticky top-0 z-30 backdrop-blur-md bg-white/85 dark:bg-slate-900/85 border-b border-slate-200 dark:border-slate-800';
        el.innerHTML = `
            <div class="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                <div class="flex items-center gap-3 min-w-0">
                    ${opts.homeHref
                        ? `<a href="${esc(opts.homeHref)}" data-testid="home-link" aria-label="На головну" class="shrink-0">${logo}</a>`
                        : logo}
                    <div class="min-w-0">
                        <h1 class="font-bold text-base sm:text-lg leading-tight tracking-tight truncate">${brand}</h1>
                        ${opts.subtitle ? `<p class="text-[11px] text-slate-500 dark:text-slate-400 hidden ${opts.navHtml ? 'lg:block' : 'sm:block'}">${esc(opts.subtitle)}</p>` : ''}
                    </div>
                </div>
                ${opts.navHtml || ''}
                ${THEME_BTN}
            </div>
            ${opts.mobileNavHtml || ''}`;

        el.querySelector('[data-action="toggle-theme"]').addEventListener('click', EP.theme.toggle);
    };
})(window.EP);
