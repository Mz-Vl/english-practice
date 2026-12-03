/**
 * Loads assets/js/core/visuals.js in Node (no browser), the same way the unit tests load other modules.
 */
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { ROOT } from './data';

export function loadVisuals(reducedMotion = false) {
    const escape = (s: unknown) => String(s ?? '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const EP: any = { util: { escape } };
    const window: any = { EP, matchMedia: () => ({ matches: reducedMotion }) };
    window.window = window;
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/js/core/visuals.js'), 'utf8'), vm.createContext(window), { filename: 'visuals.js' });
    return EP.visuals;
}
