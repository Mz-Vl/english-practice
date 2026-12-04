/**
 * Unit tests for the vocabulary builder (assets/js/core/vocab.js):
 * one word entry becomes a word-list item, a trainer question and a write task.
 */
import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { ROOT } from '../helpers/data';

function loadVocab() {
    const ctx: any = vm.createContext({});
    ctx.window = ctx;
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/js/core/vocab.js'), 'utf8'), ctx, { filename: 'vocab.js' });
    return ctx.EP.vocab;
}

const vocab = loadVocab();
const W = (n: number, pos: string, en: string, ex: string, more: object = {}) =>
    ({ n, pos, en, ua: `ua ${n}`, note: `note ${n}`, ex, exUa: `exUa ${n}`, ctx: `ctx ${n}`, ...more });

const ENTRIES = [
    W(1, 'verb', 'come across', 'I [[came across]] an old bug.'),
    W(2, 'verb', 'tackle', 'Let\'s [[tackle]] it.'),
    W(3, 'verb', 'emerge', 'Problems [[emerged]] later.'),
    W(4, 'verb', 'impede', 'Slow reviews [[impede]] us.'),
    W(5, 'noun', 'roadblock', 'The only [[roadblock]] is access.', { syn: 'obstacle' }),
    W(6, 'noun', 'setback', 'It was a [[setback]].', { syn: 'obstacle' }),
    W(7, 'noun', 'flaw', 'A [[flaw]] in the design.'),
    W(8, 'linker', 'however', '[[However]], it is slow.')
];

test.describe('vocabulary builder', () => {
    test('split finds the marked form and makes a blank', () => {
        expect(vocab.split(ENTRIES[0])).toEqual({ form: 'came across', sentence: 'I ___ an old bug.', plain: 'I came across an old bug.' });
        expect(() => vocab.split(W(9, 'verb', 'x', 'No mark here.'))).toThrow(/mark the practised form/);
    });

    test('wrong options prefer the same part of speech', () => {
        const wrong = vocab.distractors(ENTRIES[0], ENTRIES);
        expect(wrong).toHaveLength(3);
        expect(wrong.sort()).toEqual(['emerged', 'impede', 'tackle']);
    });

    test('near-synonyms are never offered as wrong options for each other', () => {
        const wrong = vocab.distractors(ENTRIES[4], ENTRIES);
        expect(wrong).not.toContain('setback');
        expect(wrong).toContain('flaw');
    });

    test('options are deterministic: the same word always gets the same question', () => {
        const a = vocab.build(ENTRIES).trainer.questions;
        const b = vocab.build(ENTRIES).trainer.questions;
        expect(a).toEqual(b);
    });

    test('option case follows the blank position', () => {
        expect(vocab.fitCase('What with', false)).toBe('what with');
        expect(vocab.fitCase('however', true)).toBe('However');
        expect(vocab.fitCase("I'll pass", false)).toBe("I'll pass");
    });

    test('build makes a complete topic part from the entries', () => {
        const part = vocab.build(ENTRIES);
        expect(part.modules).toEqual(['words', 'trainer', 'write']);
        expect(part.words.entries).toBe(ENTRIES);

        const q = part.trainer.questions[0];
        expect(q).toMatchObject({ id: 1, type: 'verb', context: 'ctx 1', sentence: 'I ___ an old bug.', translation: 'exUa 1', explanation: 'note 1' });
        expect(q.category).toBe('come across — ua 1');
        expect(q.options[q.correct]).toBe('came across');
        expect(new Set(q.options).size).toBe(q.options.length);

        const t = part.write.tasks[0];
        expect(t).toMatchObject({ id: 'w1', sentence: 'I ___ an old bug.', verb: 'ua 1', answers: ['came across'] });
        expect(t.hint).toContain('«ca…»');
        expect(t.hint).toContain('come across');

        // Filters only for the parts of speech that exist.
        expect(part.trainer.filters.map((f: any) => f.id)).toEqual(['verb', 'noun', 'linker']);
    });

    test('the capitalised blank at the start of a sentence keeps capitals in every option', () => {
        const q = vocab.build(ENTRIES).trainer.questions.find((x: any) => x.id === 8);
        for (const o of q.options) expect(o[0], o).toBe(o[0].toUpperCase());
    });
});
