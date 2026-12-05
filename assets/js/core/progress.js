/**
 * Learning progress: spaced repetition (Leitner boxes), daily goal, streak,
 * daily-mix queue and persistence in localStorage.
 *
 * Split in two parts:
 *   EP.date / EP.srs — pure functions (no DOM, no storage), unit-tested in Node.
 *   EP.progress      — storage-backed API used by the pages.
 *   EP.session       — the running trainer / write session, kept across page reloads.
 *
 * A "card" is one trainer question, keyed as "<topicId>:<questionId>".
 */
(function (EP) {
    'use strict';

    // ---------------------------------------------------------------
    // Dates as local "YYYY-MM-DD" strings (comparable as strings, no UTC shift)
    // ---------------------------------------------------------------
    const pad = n => String(n).padStart(2, '0');

    EP.date = {
        format(d) {
            return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
        },
        today() {
            return EP.date.format(new Date());
        },
        addDays(day, n) {
            const [y, m, d] = day.split('-').map(Number);
            return EP.date.format(new Date(y, m - 1, d + n));
        },
        /** Whole days from a to b (b - a). */
        diff(a, b) {
            const [ya, ma, da] = a.split('-').map(Number);
            const [yb, mb, db] = b.split('-').map(Number);
            return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 86400000);
        }
    };

    // ---------------------------------------------------------------
    // Spaced repetition
    // ---------------------------------------------------------------
    /** Days until the next review for each box. Box 0 = new or just failed. */
    const INTERVALS = [1, 1, 3, 7, 14, 30];
    const MAX_BOX = INTERVALS.length - 1;
    /** A card counts as mastered once its review interval is a week or more. */
    const MASTERED_BOX = 3;
    const DAILY_GOAL = 10;
    const DAILY_SIZE = 12;

    EP.srs = {
        INTERVALS, MAX_BOX, MASTERED_BOX, DAILY_GOAL, DAILY_SIZE,

        key(topicId, questionId) {
            return `${topicId}:${questionId}`;
        },

        /** Returns the updated card after an answer (does not mutate the input). */
        schedule(card, correct, today) {
            const prev = card || { box: 0, seen: 0, correct: 0, wrong: 0 };
            const box = correct ? Math.min(prev.box + 1, MAX_BOX) : 0;
            return {
                box,
                due: EP.date.addDays(today, INTERVALS[box]),
                last: today,
                seen: prev.seen + 1,
                correct: prev.correct + (correct ? 1 : 0),
                wrong: prev.wrong + (correct ? 0 : 1)
            };
        },

        isDue(card, today) {
            return !!card && card.due <= today;
        },

        /** 'new' | 'learning' | 'mastered' */
        status(card) {
            if (!card) return 'new';
            return card.box >= MASTERED_BOX ? 'mastered' : 'learning';
        },

        /**
         * Consecutive days (ending today or yesterday) on which the daily goal was met.
         * Today does not break the streak while the goal is still reachable.
         */
        streak(days, today, goal = DAILY_GOAL) {
            const met = day => ((days[day] && days[day].answered) || 0) >= goal;
            let day = met(today) ? today : EP.date.addDays(today, -1);
            let count = 0;
            while (met(day)) {
                count++;
                day = EP.date.addDays(day, -1);
            }
            return count;
        },

        /**
         * Builds the daily-mix queue.
         * @param items  [{ key, topicId, question }] — every question of every topic, in data order
         * @param cards  { [key]: card }
         * Order of priority: due reviews (weakest first) → new cards (round-robin across topics)
         * → extra practice (cards whose review is closest).
         * The round-robin starts with the topics you have started least, so that with more topics
         * than DAILY_SIZE the last topics in the registry are not left out of every portion.
         */
        buildDailyQueue(items, cards, today, size = DAILY_SIZE) {
            const due = items
                .filter(it => EP.srs.isDue(cards[it.key], today))
                .sort((a, b) => cards[a.key].box - cards[b.key].box || cards[a.key].due.localeCompare(cards[b.key].due));

            const byTopic = new Map();
            items.filter(it => !cards[it.key]).forEach(it => {
                if (!byTopic.has(it.topicId)) byTopic.set(it.topicId, []);
                byTopic.get(it.topicId).push(it);
            });
            const started = new Map();
            items.filter(it => cards[it.key]).forEach(it => started.set(it.topicId, (started.get(it.topicId) || 0) + 1));
            // Array.prototype.sort is stable: topics with equal progress keep registry order.
            const lists = [...byTopic.entries()]
                .sort(([a], [b]) => (started.get(a) || 0) - (started.get(b) || 0))
                .map(([, list]) => list);
            const fresh = [];
            for (let i = 0; lists.some(l => i < l.length); i++) {
                lists.forEach(l => { if (i < l.length) fresh.push(l[i]); });
            }

            const extra = items
                .filter(it => cards[it.key] && !EP.srs.isDue(cards[it.key], today))
                .sort((a, b) => cards[a.key].due.localeCompare(cards[b.key].due) || cards[a.key].box - cards[b.key].box);

            return [...due, ...fresh, ...extra].slice(0, size);
        },

        /** Validates an imported progress object. */
        isValidState(state) {
            return !!state && typeof state === 'object' && state.version === 1 &&
                !!state.cards && typeof state.cards === 'object' &&
                !!state.days && typeof state.days === 'object';
        }
    };

    // ---------------------------------------------------------------
    // Storage-backed progress
    // ---------------------------------------------------------------
    const STORAGE_KEY = 'ep_progress_v1';
    const emptyState = () => ({ version: 1, cards: {}, days: {} });
    const listeners = [];

    function read() {
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY);
            const state = raw ? JSON.parse(raw) : null;
            return EP.srs.isValidState(state) ? state : emptyState();
        } catch (e) {
            return emptyState();
        }
    }

    function write(state) {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) { /* storage full or blocked: progress just isn't saved */ }
        listeners.forEach(fn => fn(state));
    }

    EP.progress = {
        STORAGE_KEY,

        load: read,

        onChange(fn) {
            listeners.push(fn);
        },

        record(topicId, questionId, correct) {
            const state = read();
            const today = EP.date.today();
            const key = EP.srs.key(topicId, questionId);
            state.cards[key] = EP.srs.schedule(state.cards[key], correct, today);
            const day = state.days[today] || { answered: 0, correct: 0 };
            day.answered++;
            if (correct) day.correct++;
            state.days[today] = day;
            write(state);
        },

        /** Summary for the home page and the daily page. */
        summary(items) {
            const state = read();
            const today = EP.date.today();
            const counts = { new: 0, learning: 0, mastered: 0, due: 0 };
            items.forEach(it => {
                const card = state.cards[it.key];
                counts[EP.srs.status(card)]++;
                if (EP.srs.isDue(card, today)) counts.due++;
            });
            const todayLog = state.days[today] || { answered: 0, correct: 0 };
            return {
                ...counts,
                total: items.length,
                todayAnswered: todayLog.answered,
                goal: DAILY_GOAL,
                streak: EP.srs.streak(state.days, today)
            };
        },

        dailyQueue(items) {
            return EP.srs.buildDailyQueue(items, read().cards, EP.date.today());
        },

        exportJson() {
            return JSON.stringify(read(), null, 2);
        },

        /** Replaces progress with an imported state. Returns false for invalid data. */
        importJson(text) {
            let state;
            try { state = JSON.parse(text); } catch (e) { return false; }
            if (!EP.srs.isValidState(state)) return false;
            write(state);
            return true;
        },

        reset() {
            write(emptyState());
            EP.session.clearAll();
        }
    };

    // ---------------------------------------------------------------
    // Helpers shared by pages
    // ---------------------------------------------------------------
    /** Loads data files of all ready topics and returns flat trainer items. */
    EP.loadAllTrainerItems = async function () {
        const ready = (EP.TOPIC_REGISTRY || []).filter(t => t.status === 'ready' && t.file);
        await Promise.all(ready.filter(t => !EP.topics[t.id]).map(t => EP.util.loadScript(t.file)));
        const items = [];
        ready.forEach(entry => {
            const topic = EP.topics[entry.id];
            if (!topic || !topic.trainer) return;
            topic.trainer.questions.forEach(q => items.push({
                key: EP.srs.key(entry.id, q.id),
                topicId: entry.id,
                topicTitle: topic.title,
                question: q
            }));
        });
        return items;
    };

    /**
     * Running practice sessions (trainer / write), so a page reload resumes where you were.
     * A session is saved as question keys, never as question objects: the topic data stays the
     * single source of truth, and a session that refers to a missing question is just dropped.
     * Sessions live for the current day only.
     */
    const SESSION_PREFIX = 'ep_session_v1:';
    EP.session = {
        load(key) {
            try {
                const saved = JSON.parse(window.localStorage.getItem(SESSION_PREFIX + key) || 'null');
                return saved && saved.date === EP.date.today() ? saved : null;
            } catch (e) {
                return null;
            }
        },
        save(key, value) {
            try {
                window.localStorage.setItem(SESSION_PREFIX + key, JSON.stringify({ ...value, date: EP.date.today() }));
            } catch (e) { /* storage is optional: the session simply is not kept */ }
        },
        clear(key) {
            try { window.localStorage.removeItem(SESSION_PREFIX + key); } catch (e) { /* see save() */ }
        },
        clearAll() {
            try {
                const ls = window.localStorage;
                const keys = [];
                for (let i = 0; i < ls.length; i++) {
                    if ((ls.key(i) || '').startsWith(SESSION_PREFIX)) keys.push(ls.key(i));
                }
                keys.forEach(k => ls.removeItem(k));
            } catch (e) { /* see save() */ }
        }
    };

    /** Ukrainian plural: plural(5, ['день', 'дні', 'днів']) → 'днів'. */
    EP.util.plural = function (n, forms) {
        const n10 = n % 10, n100 = n % 100;
        if (n10 === 1 && n100 !== 11) return forms[0];
        if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return forms[1];
        return forms[2];
    };
})(window.EP = window.EP || {});
