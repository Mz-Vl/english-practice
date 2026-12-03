/**
 * Перевірка КОНТЕНТУ тем без браузера.
 * Ловить помилки, які легко зробити, коли додаєш нові питання або теми вручну:
 * дублікати ID, неправильний індекс відповіді, відсутній пропуск ___ тощо.
 */
import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import vm from 'vm';

const ROOT = path.resolve(__dirname, '../..');

type Registry = { id: string; file?: string; status: string; title: string }[];

/** Виконує скрипти даних у пісочниці з мінімальним EP, як це робить браузер. */
function loadData() {
    const EP: any = { topics: {}, registerTopic: (t: any) => { EP.topics[t.id] = t; } };
    const ctx = vm.createContext({ EP });
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'data/topics.js'), 'utf8'), ctx);
    const registry: Registry = EP.TOPIC_REGISTRY;
    for (const entry of registry.filter(e => e.status === 'ready')) {
        vm.runInContext(fs.readFileSync(path.join(ROOT, entry.file!), 'utf8'), ctx, { filename: entry.file });
    }
    return { registry, topics: EP.topics as Record<string, any> };
}

const { registry, topics } = loadData();
const KNOWN_MODULES = fs.readdirSync(path.join(ROOT, 'assets/js/modules')).map(f => path.basename(f, '.js'));
const topicHtml = fs.readFileSync(path.join(ROOT, 'topic.html'), 'utf8');

function duplicates<T>(values: T[]): T[] {
    return [...new Set(values.filter((v, i) => values.indexOf(v) !== i))];
}

test.describe('Реєстр тем', () => {
    test('ID тем унікальні, статус коректний', () => {
        expect(duplicates(registry.map(t => t.id))).toEqual([]);
        for (const t of registry) {
            expect(['ready', 'planned'], `статус ${t.id}`).toContain(t.status);
        }
    });

    test('кожна готова тема має файл, і файл реєструє тему з тим самим ID', () => {
        for (const entry of registry.filter(e => e.status === 'ready')) {
            expect(entry.file, `file для ${entry.id}`).toBeTruthy();
            expect(fs.existsSync(path.join(ROOT, entry.file!)), `${entry.file} існує`).toBe(true);
            expect(topics[entry.id], `${entry.file} викликає EP.registerTopic({ id: '${entry.id}' })`).toBeDefined();
        }
    });

    test('модулі всіх модулів тем існують і підключені в topic.html', () => {
        for (const topic of Object.values(topics)) {
            for (const mod of topic.modules) {
                expect(KNOWN_MODULES, `модуль "${mod}" (тема ${topic.id})`).toContain(mod);
                expect(topicHtml, `topic.html підключає modules/${mod}.js`).toContain(`assets/js/modules/${mod}.js`);
                expect(topic[mod], `тема ${topic.id} має дані для модуля "${mod}"`).toBeDefined();
            }
        }
    });
});

for (const topic of Object.values(topics)) {
    test.describe(`Тема «${topic.id}»`, () => {
        if (topic.timeline) {
            test('timeline: унікальні ID, валідні категорії та координати', () => {
                const items = topic.timeline.items;
                expect(items.length).toBeGreaterThan(0);
                expect(duplicates(items.map((t: any) => t.id))).toEqual([]);

                for (const t of items) {
                    const where = `час ${t.id}`;
                    expect(['perfect', 'continuous'], where).toContain(t.category);
                    for (const field of ['name', 'essence', 'formula', 'exampleEn', 'exampleUa', 'exampleWhy']) {
                        expect(t[field], `${where}.${field}`).toBeTruthy();
                    }
                    expect(Array.isArray(t.markers) && t.markers.length > 0, `${where}.markers`).toBe(true);
                    const { startX, anchorX } = t.timeline;
                    expect(startX, `${where}: startX у межах SVG`).toBeGreaterThanOrEqual(30);
                    expect(anchorX, `${where}: anchorX у межах SVG`).toBeLessThanOrEqual(770);
                    expect(startX, `${where}: старт раніше за якір`).toBeLessThan(anchorX);
                }
            });
        }

        if (topic.versus) {
            test('versus: унікальні ID і заповнені обидві сторони', () => {
                const pairs = topic.versus.pairs;
                expect(pairs.length).toBeGreaterThan(0);
                expect(duplicates(pairs.map((p: any) => p.id))).toEqual([]);
                for (const p of pairs) {
                    for (const side of ['left', 'right']) {
                        for (const field of ['Name', 'Rule', 'Example', 'Ua']) {
                            expect(p[side + field], `пара ${p.id}.${side}${field}`).toBeTruthy();
                        }
                    }
                    expect(p.lifehack, `пара ${p.id}.lifehack`).toBeTruthy();
                }
            });
        }

        if (topic.trainer) {
            const questions = topic.trainer.questions;

            test('trainer: унікальні ID питань і унікальні ситуації', () => {
                expect(questions.length).toBeGreaterThan(0);
                expect(duplicates(questions.map((q: any) => q.id))).toEqual([]);
                // Контекст використовується як «відбиток» питання в e2e-тестах.
                expect(duplicates(questions.map((q: any) => q.context))).toEqual([]);
            });

            test('trainer: кожне питання коректне', () => {
                for (const q of questions) {
                    const where = `питання #${q.id}`;
                    expect(q.sentence.split('___').length - 1, `${where}: рівно один пропуск ___`).toBe(1);
                    expect(q.options.length, `${where}: 2–6 варіантів`).toBeGreaterThanOrEqual(2);
                    expect(q.options.length, `${where}: 2–6 варіантів`).toBeLessThanOrEqual(6);
                    expect(duplicates(q.options), `${where}: варіанти не повторюються`).toEqual([]);
                    expect(Number.isInteger(q.correct), `${where}: correct — ціле число`).toBe(true);
                    expect(q.correct, `${where}: індекс правильної відповіді в межах`).toBeGreaterThanOrEqual(0);
                    expect(q.correct, `${where}: індекс правильної відповіді в межах`).toBeLessThan(q.options.length);
                    for (const field of ['context', 'translation', 'explanation', 'tenseName', 'category']) {
                        expect(q[field], `${where}.${field}`).toBeTruthy();
                    }
                }
            });

            test('trainer: кожен фільтр дає хоча б одне питання', () => {
                for (const f of topic.trainer.filters || []) {
                    const count = questions.filter((q: any) =>
                        Object.entries(f.match).every(([k, v]) => q[k] === v)).length;
                    expect(count, `фільтр "${f.id}"`).toBeGreaterThan(0);
                }
            });
        }
    });
}
