/**
 * Loads the topic registry and topic data in Node, the same way the browser does,
 * so tests can be driven by the data instead of hard-coded topic lists.
 */
import fs from 'fs';
import path from 'path';
import vm from 'vm';

export const ROOT = path.resolve(__dirname, '../..');

export type RegistryEntry = { id: string; file?: string; status: 'ready' | 'planned'; title: string; group: string };
export type TopicGroup = { id: string; title: string; icon?: string; description?: string };

function load() {
    const EP: any = { topics: {}, registerTopic: (t: any) => { EP.topics[t.id] = t; } };
    const ctx = vm.createContext({ EP });
    ctx.window = ctx;
    // Vocabulary topics build their trainer and write parts with EP.vocab.
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/js/core/vocab.js'), 'utf8'), ctx, { filename: 'vocab.js' });
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'data/topics.js'), 'utf8'), ctx);
    const registry: RegistryEntry[] = EP.TOPIC_REGISTRY;
    for (const entry of registry.filter(e => e.status === 'ready')) {
        vm.runInContext(fs.readFileSync(path.join(ROOT, entry.file!), 'utf8'), ctx, { filename: entry.file });
    }
    return { registry, groups: (EP.TOPIC_GROUPS || []) as TopicGroup[], topics: EP.topics as Record<string, any> };
}

export const { registry, groups, topics } = load();
export const readyTopics = registry.filter(t => t.status === 'ready');
export const plannedTopics = registry.filter(t => t.status === 'planned');

/** Every memory visual of a topic, with a human-readable location for failure messages. */
export function visualsOf(topic: any): { where: string; spec: any }[] {
    const out: { where: string; spec: any }[] = [];
    const add = (where: string, v: any) => {
        if (!v) return;
        (Array.isArray(v) ? v : [v]).forEach((spec, i) => out.push({ where: `${where}[${i}]`, spec }));
    };
    if (topic.overview) {
        add('overview.intro.visual', topic.overview.intro.visual);
        topic.overview.items.forEach((it: any) => add(`item ${it.id}.visual`, it.visual));
    }
    if (topic.versus) topic.versus.pairs.forEach((p: any) => add(`pair ${p.id}.visual`, p.visual));
    return out;
}
