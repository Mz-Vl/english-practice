/**
 * Unit tests for the spaced-repetition and progress logic (assets/js/core/progress.js).
 * The script runs in a Node vm with an in-memory localStorage: no browser needed.
 */
import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { ROOT } from '../helpers/data';

const SOURCE = fs.readFileSync(path.join(ROOT, 'assets/js/core/progress.js'), 'utf8');

function loadEP() {
    const store = new Map<string, string>();
    const window: any = {
        EP: { util: {} },
        localStorage: {
            getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
            setItem: (k: string, v: string) => { store.set(k, String(v)); },
            removeItem: (k: string) => { store.delete(k); },
            key: (i: number) => [...store.keys()][i] ?? null,
            get length() { return store.size; }
        }
    };
    window.window = window;
    vm.runInContext(SOURCE, vm.createContext(window), { filename: 'progress.js' });
    return { EP: window.EP, store };
}

const { EP } = loadEP();
const { srs, date } = EP;

const item = (topicId: string, id: number) => ({ key: `${topicId}:${id}`, topicId, question: { id } });
const card = (box: number, due: string) => ({ box, due, last: '2026-01-01', seen: 1, correct: 1, wrong: 0 });

test.describe('Dates', () => {
    test('addDays crosses month, year and leap day boundaries', () => {
        expect(date.addDays('2026-01-31', 1)).toBe('2026-02-01');
        expect(date.addDays('2026-12-31', 1)).toBe('2027-01-01');
        expect(date.addDays('2028-02-28', 1)).toBe('2028-02-29');
        expect(date.addDays('2026-03-01', -1)).toBe('2026-02-28');
    });

    test('diff counts whole days across a DST change', () => {
        expect(date.diff('2026-03-28', '2026-03-30')).toBe(2);
        expect(date.diff('2026-10-24', '2026-10-26')).toBe(2);
    });
});

test.describe('Scheduling (Leitner boxes)', () => {
    const today = '2026-05-10';

    test('a correct answer moves the card up one box and spaces the next review', () => {
        let c = srs.schedule(undefined, true, today);
        expect(c).toMatchObject({ box: 1, due: '2026-05-11', seen: 1, correct: 1, wrong: 0 });
        c = srs.schedule(c, true, today);
        expect(c).toMatchObject({ box: 2, due: '2026-05-13' });
        c = srs.schedule(c, true, today);
        expect(c).toMatchObject({ box: 3, due: '2026-05-17' });
        expect(srs.status(c)).toBe('mastered');
    });

    test('the box is capped at the last interval', () => {
        let c: any;
        for (let i = 0; i < 10; i++) c = srs.schedule(c, true, today);
        expect(c.box).toBe(srs.MAX_BOX);
        expect(c.due).toBe(date.addDays(today, srs.INTERVALS[srs.MAX_BOX]));
    });

    test('a wrong answer sends the card back to box 0, due tomorrow', () => {
        const c = srs.schedule(card(4, '2026-05-10'), false, today);
        expect(c).toMatchObject({ box: 0, due: '2026-05-11', wrong: 1 });
        expect(srs.status(c)).toBe('learning');
    });

    test('schedule does not mutate the previous card', () => {
        const prev = card(2, '2026-05-10');
        srs.schedule(prev, true, today);
        expect(prev.box).toBe(2);
    });

    test('isDue and status', () => {
        expect(srs.isDue(undefined, today)).toBe(false);
        expect(srs.isDue(card(1, '2026-05-10'), today)).toBe(true);
        expect(srs.isDue(card(1, '2026-05-09'), today)).toBe(true);
        expect(srs.isDue(card(1, '2026-05-11'), today)).toBe(false);
        expect(srs.status(undefined)).toBe('new');
    });
});

test.describe('Streak', () => {
    const goal = 10;
    const days = (...list: [string, number][]) => Object.fromEntries(list.map(([d, n]) => [d, { answered: n, correct: n }]));

    test('counts consecutive days with the goal met', () => {
        const d = days(['2026-05-07', 10], ['2026-05-08', 12], ['2026-05-09', 10], ['2026-05-10', 11]);
        expect(srs.streak(d, '2026-05-10', goal)).toBe(4);
    });

    test('today without the goal yet does not break the streak', () => {
        const d = days(['2026-05-08', 10], ['2026-05-09', 10], ['2026-05-10', 3]);
        expect(srs.streak(d, '2026-05-10', goal)).toBe(2);
    });

    test('a missed day or a day below the goal breaks it', () => {
        expect(srs.streak(days(['2026-05-07', 10], ['2026-05-09', 10]), '2026-05-10', goal)).toBe(1);
        expect(srs.streak(days(['2026-05-08', 10], ['2026-05-09', 9]), '2026-05-10', goal)).toBe(0);
        expect(srs.streak({}, '2026-05-10', goal)).toBe(0);
    });
});

test.describe('Daily queue', () => {
    const today = '2026-05-10';
    const items = [
        ...[1, 2, 3, 4, 5].map(id => item('a', id)),
        ...[1, 2, 3].map(id => item('b', id))
    ];

    test('new cards alternate between topics', () => {
        const q = srs.buildDailyQueue(items, {}, today, 6);
        expect(q.map((i: any) => i.key)).toEqual(['a:1', 'b:1', 'a:2', 'b:2', 'a:3', 'b:3']);
    });

    test('due reviews come first, weakest box first; then new; then upcoming reviews', () => {
        const cards = {
            'a:1': card(3, '2026-05-09'),
            'a:2': card(0, '2026-05-10'),
            'b:1': card(1, '2026-05-08'),
            'a:3': card(2, '2026-05-20'),
            'b:2': card(1, '2026-05-12')
        };
        const q = srs.buildDailyQueue(items, cards, today, 20);
        expect(q.map((i: any) => i.key)).toEqual([
            'a:2', 'b:1', 'a:1',          // due: box 0, 1, 3
            'b:3', 'a:4', 'a:5',          // new, round-robin; b is started less (2 vs 3), so it goes first
            'b:2', 'a:3'                  // not due yet, nearest first
        ]);
    });

    test('with more topics than the portion size, no topic is left out for good', () => {
        // 13 topics x 3 questions, portion of 12: the 13th topic misses the first portion...
        const many = Array.from({ length: 13 }, (_, t) => [1, 2, 3].map(id => item(`t${t + 1}`, id))).flat();
        const first = srs.buildDailyQueue(many, {}, today, 12);
        expect(new Set(first.map((i: any) => i.topicId)).size).toBe(12);
        expect(first.some((i: any) => i.topicId === 't13')).toBe(false);

        // ...but once those 12 are answered, it is the first new card of the next portion.
        const answered = Object.fromEntries(first.map((i: any) => [i.key, card(1, '2026-05-11')]));
        const second = srs.buildDailyQueue(many, answered, today, 12);
        expect(second[0].key).toBe('t13:1');
    });

    test('the queue is limited to the requested size', () => {
        expect(srs.buildDailyQueue(items, {}, today, 3)).toHaveLength(3);
        expect(srs.buildDailyQueue(items, {}, today)).toHaveLength(Math.min(items.length, srs.DAILY_SIZE));
    });
});

test.describe('Stored progress', () => {
    test('record updates the card and today\'s log; summary counts them', () => {
        const { EP } = loadEP();
        const items = [item('a', 1), item('a', 2), item('b', 1)];
        EP.progress.record('a', 1, true);
        EP.progress.record('b', 1, false);

        const today = EP.date.today();
        const state = EP.progress.load();
        expect(state.cards['a:1']).toMatchObject({ box: 1, due: EP.date.addDays(today, 1) });
        expect(state.cards['b:1']).toMatchObject({ box: 0, wrong: 1 });
        expect(state.days[today]).toEqual({ answered: 2, correct: 1 });

        expect(EP.progress.summary(items)).toMatchObject({ new: 1, learning: 2, mastered: 0, due: 0, total: 3, todayAnswered: 2 });
    });

    test('onChange listeners are notified', () => {
        const { EP } = loadEP();
        let calls = 0;
        EP.progress.onChange(() => calls++);
        EP.progress.record('a', 1, true);
        EP.progress.reset();
        expect(calls).toBe(2);
    });

    test('export → import round trip; invalid files are rejected and leave progress intact', () => {
        const source = loadEP().EP;
        source.progress.record('a', 1, true);
        const json = source.progress.exportJson();

        const { EP } = loadEP();
        expect(EP.progress.importJson(json)).toBe(true);
        expect(EP.progress.load()).toEqual(JSON.parse(json));

        for (const bad of ['not json', '{}', '{"version":2,"cards":{},"days":{}}', '{"version":1,"cards":null,"days":{}}', 'null']) {
            expect(EP.progress.importJson(bad), bad).toBe(false);
        }
        expect(EP.progress.load()).toEqual(JSON.parse(json));
    });

    test('corrupted storage falls back to empty progress', () => {
        const { EP, store } = loadEP();
        store.set(EP.progress.STORAGE_KEY, '{broken');
        expect(EP.progress.load()).toEqual({ version: 1, cards: {}, days: {} });
    });
});

test.describe('Ukrainian plural', () => {
    test('picks the right form', () => {
        const f = ['день', 'дні', 'днів'];
        const cases: [number, string][] = [[0, 'днів'], [1, 'день'], [2, 'дні'], [4, 'дні'], [5, 'днів'], [11, 'днів'], [12, 'днів'], [14, 'днів'], [21, 'день'], [22, 'дні'], [111, 'днів'], [101, 'день']];
        for (const [n, form] of cases) expect(EP.util.plural(n, f), String(n)).toBe(form);
    });
});

test.describe('Running session', () => {
    test('is kept for the current day only', () => {
        const { EP, store } = loadEP();
        EP.session.save('t:trainer', { idx: 3 });
        expect(EP.session.load('t:trainer')).toMatchObject({ idx: 3, date: EP.date.today() });

        const saved = JSON.parse(store.get('ep_session_v1:t:trainer')!);
        store.set('ep_session_v1:t:trainer', JSON.stringify({ ...saved, date: EP.date.addDays(EP.date.today(), -1) }));
        expect(EP.session.load('t:trainer')).toBeNull();
    });

    test('broken data reads as no session', () => {
        const { EP, store } = loadEP();
        store.set('ep_session_v1:x', '{not json');
        expect(EP.session.load('x')).toBeNull();
        expect(EP.session.load('missing')).toBeNull();
    });

    test('a progress reset clears every session but nothing else', () => {
        const { EP, store } = loadEP();
        EP.session.save('a:trainer', { idx: 1 });
        EP.session.save('daily', { idx: 2 });
        store.set('ep_theme', 'dark');
        EP.progress.reset();
        expect([...store.keys()].filter(k => k.startsWith('ep_session_v1:'))).toEqual([]);
        expect(store.get('ep_theme')).toBe('dark');
    });
});
