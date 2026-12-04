/**
 * Unit tests for answer checking in the "write it yourself" module (assets/js/modules/write.js).
 */
import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { ROOT, topics } from '../helpers/data';

function loadModule() {
    const EP: any = { modules: {}, util: { escape: (s: string) => s }, registerModule: (id: string, m: any) => { EP.modules[id] = m; } };
    const window: any = { EP };
    window.window = window;
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/js/modules/write.js'), 'utf8'), vm.createContext(window), { filename: 'write.js' });
    return EP.modules.write;
}

const { normalize, check, markWords } = loadModule();

test.describe('normalize', () => {
    test('ignores case, extra spaces and punctuation', () => {
        expect(normalize('  Was   BUILT. ')).toBe('was built');
        expect(normalize('Have the tickets been booked?')).toBe('have the tickets been booked');
    });

    test('expands contractions and curly apostrophes', () => {
        expect(normalize("hasn't been fixed")).toBe('has not been fixed');
        expect(normalize('hasn’t been fixed')).toBe('has not been fixed');
        expect(normalize("won't be finished")).toBe('will not be finished');
        expect(normalize("can't be shared")).toBe(normalize('cannot be shared'));
        expect(normalize("mustn't be shared")).toBe('must not be shared');
    });

    test('accepts any apostrophe a keyboard produces, a missing one and spaces around it', () => {
        // Regression: "don't understand" must match the model answer "do not understand" however it is typed.
        for (const typed of ["don't understand", 'don’t understand', 'dont understand', 'don′t understand',
            'donʹt understand', 'don＇t understand', "don ' t understand", 'DONT understand.']) {
            expect(check(typed, ['do not understand']).ok, typed).toBe(true);
        }
        expect(normalize('didnt')).toBe('did not');
        expect(normalize('isnt')).toBe('is not');
        expect(normalize('cant')).toBe('can not');
    });

    test('expands the unambiguous positive contractions', () => {
        expect(normalize("I'm working")).toBe('i am working');
        expect(normalize("they're late")).toBe('they are late');
        expect(normalize("we've done")).toBe('we have done');
        expect(normalize("I'll call")).toBe('i will call');
        // "Won" and "wont" stay words; only negations without an apostrophe are rebuilt.
        expect(normalize('the team won')).toBe('the team won');
    });

    test('keeps apostrophes that are part of words', () => {
        expect(normalize("the world's coffee")).toBe("the world's coffee");
    });
});

test.describe('check', () => {
    const answers = ['has been cancelled', 'was cancelled', 'got cancelled'];

    test('accepts any listed answer and returns the matching one', () => {
        expect(check('Was cancelled', answers)).toEqual({ ok: true, answer: 'was cancelled' });
        expect(check('got cancelled!', answers)).toEqual({ ok: true, answer: 'got cancelled' });
    });

    test('accepts a contracted form of the answer', () => {
        expect(check("wasn't invited", ['was not invited']).ok).toBe(true);
    });

    test('is strict about grammar', () => {
        expect(check('was build', ['was built']).ok).toBe(false);
        expect(check('must be fix', ['must be fixed']).ok).toBe(false);
        expect(check('is cleaned', ['is being cleaned']).ok).toBe(false);
        expect(check('', ['was built']).ok).toBe(false);
    });

    test('on a mistake, points to the closest accepted answer', () => {
        expect(check('has cancelled', answers)).toEqual({ ok: false, answer: 'has been cancelled' });
        expect(check('got canceled', answers).answer).toBe('got cancelled');
    });
});

test.describe('markWords', () => {
    test('marks the words that match the model answer in order', () => {
        expect(markWords('was build', 'was built')).toEqual([{ word: 'was', ok: true }, { word: 'build', ok: false }]);
        expect(markWords('has cleaned', 'is being cleaned')).toEqual([{ word: 'has', ok: false }, { word: 'cleaned', ok: true }]);
        expect(markWords("hasn't fixed", 'has not been fixed').map((w: any) => w.ok)).toEqual([true, true, true]);
    });
});

// Data sanity that needs the real normalizer: every task accepts its own answers, and they are distinct.
for (const topic of Object.values(topics).filter((t: any) => t.write)) {
    test(`topic "${topic.id}": write answers are distinct after normalisation and accepted`, () => {
        for (const t of topic.write.tasks) {
            const normalized = t.answers.map(normalize);
            expect(new Set(normalized).size, `task ${t.id}: answers differ after normalisation`).toBe(normalized.length);
            for (const a of t.answers) expect(check(a, t.answers).ok, `task ${t.id}: "${a}"`).toBe(true);
        }
    });
}
