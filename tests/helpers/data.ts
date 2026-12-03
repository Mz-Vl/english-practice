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
