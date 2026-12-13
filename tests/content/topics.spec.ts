/**
 * Topic CONTENT validation without a browser.
 * Catches mistakes that are easy to make when adding questions or topics by hand:
 * duplicate IDs, an out-of-range answer index, a missing ___ blank, etc.
 */
import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { ROOT, registry, groups, topics, visualsOf } from '../helpers/data';
import { loadVisuals } from '../helpers/visuals';

const KNOWN_MODULES = fs.readdirSync(path.join(ROOT, 'assets/js/modules')).map(f => path.basename(f, '.js'));
const topicHtml = fs.readFileSync(path.join(ROOT, 'topic.html'), 'utf8');
const visuals = loadVisuals();

function duplicates<T>(values: T[]): T[] {
    return [...new Set(values.filter((v, i) => values.indexOf(v) !== i))];
}

test.describe('Explanation texts', () => {
    // Long explanations are split into blocks (EP.util.blocks), one idea per block, so they are easy to scan.
    const MAX_BLOCK = 300;
    const plainLength = (html: string) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().length;
    const isMarkup = (html: string) => /^\s*<(div|p|ol|ul|table)[\s>]/i.test(html);

    for (const topic of Object.values(topics)) {
        const intros = ['overview', 'timeline', 'write']
            .filter(mod => topic[mod]?.intro)
            .map(mod => ({ where: `${topic.id}.${mod}.intro.html`, html: topic[mod].intro.html }));
        if (intros.length === 0) continue;

        test(`"${topic.id}": intro texts are split into short blocks`, () => {
            for (const { where, html } of intros) {
                const blocks: string[] = Array.isArray(html) ? html : [html];
                for (const block of blocks.filter(b => !isMarkup(b))) {
                    expect(plainLength(block), `${where}: "${block.slice(0, 60)}…"`).toBeLessThanOrEqual(MAX_BLOCK);
                    expect(block, `${where}: use separate blocks instead of <br>`).not.toContain('<br>');
                }
            }
        });
    }
});

test.describe('Timeline pictures in tense topics', () => {
    // A shared line with several tenses must say which example is which tense (user feedback).
    // Rose marks are reference moments ("by Friday", "at 8 pm") and may stay untagged.
    const TENSE_TOPICS = ['perfect-tenses', 'present-past', 'future-forms', 'conditionals'];

    function timelines(node: any, out: any[] = []): any[] {
        if (Array.isArray(node)) node.forEach(n => timelines(n, out));
        else if (node && typeof node === 'object') {
            if (node.type === 'timeline' && Array.isArray(node.marks)) out.push(node);
            else Object.values(node).forEach(v => timelines(v, out));
        }
        return out;
    }

    for (const id of TENSE_TOPICS) {
        test(`${id}: every example on a multi-tense line is tagged with its tense`, () => {
            expect(topics[id], id).toBeTruthy();
            for (const visual of timelines(topics[id])) {
                const examples = visual.marks.filter((m: any) => m.tone !== 'rose');
                if (new Set(examples.map((m: any) => m.tone)).size < 2) continue;
                for (const m of examples) {
                    expect(typeof m.tag === 'string' && m.tag.trim().length > 0, `"${visual.title}": "${m.label}" has no tag`).toBe(true);
                }
            }
        });
    }
});

test.describe('Topic registry', () => {
    test('topic IDs are unique and statuses are valid', () => {
        expect(duplicates(registry.map(t => t.id))).toEqual([]);
        for (const t of registry) {
            expect(['ready', 'planned'], `status of ${t.id}`).toContain(t.status);
        }
    });

    test('every topic belongs to a known group, and every group has a topic', () => {
        expect(duplicates(groups.map(g => g.id))).toEqual([]);
        const groupIds = groups.map(g => g.id);
        for (const t of registry) {
            expect(groupIds, `group of ${t.id}`).toContain(t.group);
        }
        for (const g of groups) {
            expect(g.title, `title of group ${g.id}`).toBeTruthy();
            expect(registry.some(t => t.group === g.id), `group ${g.id} is not empty`).toBe(true);
        }
    });

    test('every ready topic has a file that registers a topic with the same ID', () => {
        for (const entry of registry.filter(e => e.status === 'ready')) {
            expect(entry.file, `file for ${entry.id}`).toBeTruthy();
            expect(fs.existsSync(path.join(ROOT, entry.file!)), `${entry.file} exists`).toBe(true);
            expect(topics[entry.id], `${entry.file} calls EP.registerTopic({ id: '${entry.id}' })`).toBeDefined();
        }
    });

    test('every module used by a topic exists and is included in topic.html', () => {
        for (const topic of Object.values(topics)) {
            for (const mod of topic.modules) {
                expect(KNOWN_MODULES, `module "${mod}" (topic ${topic.id})`).toContain(mod);
                expect(topicHtml, `topic.html includes modules/${mod}.js`).toContain(`assets/js/modules/${mod}.js`);
                expect(topic[mod], `topic ${topic.id} has data for module "${mod}"`).toBeDefined();
            }
        }
    });
});

for (const topic of Object.values(topics)) {
    test.describe(`Topic "${topic.id}"`, () => {
        if (topic.timeline) {
            test('timeline: unique IDs, valid categories and coordinates', () => {
                const items = topic.timeline.items;
                expect(items.length).toBeGreaterThan(0);
                expect(duplicates(items.map((t: any) => t.id))).toEqual([]);

                for (const t of items) {
                    const where = `tense ${t.id}`;
                    expect(['perfect', 'continuous'], where).toContain(t.category);
                    for (const field of ['name', 'essence', 'formula', 'exampleEn', 'exampleUa', 'exampleWhy']) {
                        expect(t[field], `${where}.${field}`).toBeTruthy();
                    }
                    expect(Array.isArray(t.markers) && t.markers.length > 0, `${where}.markers`).toBe(true);
                    const { startX, anchorX } = t.timeline;
                    expect(startX, `${where}: startX within the SVG`).toBeGreaterThanOrEqual(30);
                    expect(anchorX, `${where}: anchorX within the SVG`).toBeLessThanOrEqual(770);
                    expect(startX, `${where}: start is before the anchor`).toBeLessThan(anchorX);
                    if (t.steps !== undefined) {
                        // The animation has exactly three phases; each needs a short label.
                        expect(t.steps, `${where}.steps`).toHaveLength(3);
                        for (const label of t.steps) expect(typeof label === 'string' && label.length > 0 && label.length <= 40, `${where}.steps "${label}"`).toBe(true);
                    }
                }
            });
        }

        if (topic.overview) {
            test('overview: unique IDs, known columns, complete cards', () => {
                const { columns, items } = topic.overview;
                const columnIds = columns.map((c: any) => c.id);
                expect(duplicates(columnIds)).toEqual([]);
                expect(items.length).toBeGreaterThan(0);
                expect(duplicates(items.map((i: any) => i.id))).toEqual([]);

                for (const it of items) {
                    const where = `item ${it.id}`;
                    expect(columnIds, `${where}.column`).toContain(it.column);
                    for (const field of ['name', 'short', 'essence', 'nuance', 'exampleEn', 'exampleUa', 'exampleWhy']) {
                        expect(it[field], `${where}.${field}`).toBeTruthy();
                    }
                    expect(it.formula?.length, `${where}.formula`).toBeGreaterThan(0);
                    expect(it.markers?.length, `${where}.markers`).toBeGreaterThan(0);
                }
                for (const col of columns) {
                    expect(items.some((i: any) => i.column === col.id), `column ${col.id} has items`).toBe(true);
                }
            });
        }

        if (topic.versus) {
            test('versus: unique IDs and both sides filled in', () => {
                const pairs = topic.versus.pairs;
                expect(pairs.length).toBeGreaterThan(0);
                expect(duplicates(pairs.map((p: any) => p.id))).toEqual([]);
                for (const p of pairs) {
                    for (const side of ['left', 'right']) {
                        for (const field of ['Name', 'Rule', 'Example', 'Ua']) {
                            expect(p[side + field], `pair ${p.id}.${side}${field}`).toBeTruthy();
                        }
                    }
                    expect(p.lifehack, `pair ${p.id}.lifehack`).toBeTruthy();
                }
            });
        }

        if (topic.words) {
            test('words: every entry is complete, numbered once and marks one practised form', () => {
                const entries = topic.words.entries;
                const POS = ['verb', 'noun', 'adj', 'adv', 'phrase', 'linker'];
                expect(entries.length).toBeGreaterThan(0);
                expect(duplicates(entries.map((e: any) => e.n)), 'n is unique (progress is stored by it)').toEqual([]);
                expect(duplicates(entries.map((e: any) => e.en.toLowerCase())), 'a word is listed once').toEqual([]);
                for (const e of entries) {
                    const where = `word #${e.n} "${e.en}"`;
                    expect(Number.isInteger(e.n) && e.n > 0, `${where}: n is a positive integer`).toBe(true);
                    expect(POS, `${where}.pos`).toContain(e.pos);
                    for (const field of ['en', 'ua', 'note', 'ex', 'exUa', 'ctx']) {
                        expect(e[field], `${where}.${field}`).toBeTruthy();
                    }
                    expect((e.ex.match(/\[\[.+?\]\]/g) || []).length, `${where}: exactly one [[form]] in ex`).toBe(1);
                    expect(e.ex, `${where}: no ___ in ex (the blank is made from [[…]])`).not.toContain('___');
                }
            });
        }

        if (topic.trainer) {
            const questions = topic.trainer.questions;

            test('trainer: unique question IDs and unique contexts', () => {
                expect(questions.length).toBeGreaterThan(0);
                expect(duplicates(questions.map((q: any) => q.id))).toEqual([]);
                // The context is used as the question fingerprint in e2e tests.
                expect(duplicates(questions.map((q: any) => q.context))).toEqual([]);
            });

            test('trainer: every question is well-formed', () => {
                for (const q of questions) {
                    const where = `question #${q.id}`;
                    expect(q.sentence.split('___').length - 1, `${where}: exactly one ___ blank`).toBe(1);
                    expect(q.options.length, `${where}: 2–6 options`).toBeGreaterThanOrEqual(2);
                    expect(q.options.length, `${where}: 2–6 options`).toBeLessThanOrEqual(6);
                    expect(duplicates(q.options), `${where}: options are unique`).toEqual([]);
                    expect(Number.isInteger(q.correct), `${where}: correct is an integer`).toBe(true);
                    expect(q.correct, `${where}: correct answer index is in range`).toBeGreaterThanOrEqual(0);
                    expect(q.correct, `${where}: correct answer index is in range`).toBeLessThan(q.options.length);
                    for (const field of ['context', 'translation', 'explanation', 'tenseName', 'category']) {
                        expect(q[field], `${where}.${field}`).toBeTruthy();
                    }
                }
            });

            test('trainer: every filter matches at least one question', () => {
                for (const f of topic.trainer.filters || []) {
                    const count = questions.filter((q: any) =>
                        Object.entries(f.match).every(([k, v]) => q[k] === v)).length;
                    expect(count, `filter "${f.id}"`).toBeGreaterThan(0);
                }
            });
        }

        if (topic.write) {
            const tasks = topic.write.tasks;

            test('write: unique string IDs that do not clash with trainer IDs', () => {
                expect(tasks.length).toBeGreaterThan(0);
                const ids = tasks.map((t: any) => t.id);
                expect(duplicates(ids)).toEqual([]);
                for (const id of ids) expect(typeof id, `task id ${id}`).toBe('string');
                // Both modules share the progress store (key "<topic>:<id>").
                const trainerIds = (topic.trainer?.questions || []).map((q: any) => String(q.id));
                expect(ids.filter((id: string) => trainerIds.includes(id))).toEqual([]);
            });

            test('write: every task is well-formed', () => {
                for (const t of tasks) {
                    const where = `task ${t.id}`;
                    expect(t.sentence.split('___').length - 1, `${where}: exactly one ___ blank`).toBe(1);
                    expect(Array.isArray(t.answers) && t.answers.length > 0, `${where}: has answers`).toBe(true);
                    for (const field of ['category', 'context', 'translation', 'hint', 'explanation']) {
                        expect(t[field], `${where}.${field}`).toBeTruthy();
                    }
                    for (const a of t.answers) {
                        expect(a.trim(), `${where}: answer is trimmed`).toBe(a);
                        expect(a, `${where}: answer has no blank`).not.toContain('___');
                    }
                }
            });
        }

        const pictures = visualsOf(topic);
        if (pictures.length) {
            test('visuals: every memory picture is well-formed', () => {
                const inRange = (n: unknown) => typeof n === 'number' && n >= 0 && n <= 100;
                for (const { where, spec } of pictures) {
                    expect(visuals.TYPES, `${where}.type`).toContain(spec.type);
                    expect(spec.title, `${where}.title`).toBeTruthy();

                    if (spec.type === 'scale') {
                        const labels = spec.stops.map((s: any) => s.label);
                        expect(labels.length, `${where}: 2–6 stops`).toBeGreaterThanOrEqual(2);
                        expect(labels.length, `${where}: 2–6 stops`).toBeLessThanOrEqual(6);
                        expect(duplicates(labels), `${where}: unique stop labels`).toEqual([]);
                        expect(spec.from && spec.to, `${where}: both ends are named`).toBeTruthy();
                        if (spec.gradient) expect(visuals.GRADIENTS, `${where}.gradient`).toContain(spec.gradient);
                        for (const a of spec.active || []) expect(labels, `${where}: active "${a}" is a stop`).toContain(a);
                    }

                    if (spec.type === 'timeline') {
                        expect(spec.marks.length, `${where}: has marks`).toBeGreaterThan(0);
                        for (const m of spec.marks) {
                            const at = `${where} mark "${m.label}"`;
                            expect(m.label, `${at}: label`).toBeTruthy();
                            expect(visuals.MARK_KINDS, `${at}: kind`).toContain(m.kind);
                            if (m.kind === 'point') {
                                expect(inRange(m.at), `${at}: at is 0–100`).toBe(true);
                            } else {
                                expect(inRange(m.from) && inRange(m.to), `${at}: from / to are 0–100`).toBe(true);
                                expect(m.from, `${at}: from is before to`).toBeLessThan(m.to);
                            }
                        }
                    }

                    if (spec.type === 'transform') {
                        const text = (list: any[]) => list.map(t => (typeof t === 'string' ? t : t.t)).join(' ');
                        expect(spec.fromLabel && spec.toLabel, `${where}: both labels`).toBeTruthy();
                        expect(spec.from.length && spec.to.length, `${where}: both sentences`).toBeTruthy();
                        // A key names one word: a repeated key would make two words fly to one place.
                        expect(duplicates(spec.from.map(visuals.tokenKey)), `${where}: unique keys in "from"`).toEqual([]);
                        expect(duplicates(spec.to.map(visuals.tokenKey)), `${where}: unique keys in "to"`).toEqual([]);
                        expect(text(spec.from), `${where}: the sentence changes`).not.toBe(text(spec.to));
                    }

                    if (spec.type === 'nested') {
                        const labels = spec.layers.map((l: any) => l.label);
                        expect(labels.length, `${where}: at least 2 layers`).toBeGreaterThanOrEqual(2);
                        for (const l of spec.layers) expect(l.note, `${where} layer ${l.label}: note`).toBeTruthy();
                        if (spec.active) expect(labels, `${where}: active layer exists`).toContain(spec.active);
                    }
                }
            });
        }
    });
}
