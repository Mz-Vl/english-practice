/**
 * Unit tests for memory visuals (assets/js/core/visuals.js): the HTML they render from data.
 * Animations and buttons are covered by tests/e2e/visuals.spec.ts.
 */
import { test, expect } from '@playwright/test';
import { loadVisuals } from '../helpers/visuals';

const visuals = loadVisuals();

const SCALE = {
    type: 'scale', title: 'Certainty', from: 'No', to: 'Yes',
    stops: [{ label: "can't" }, { label: 'might' }, { label: 'may' }, { label: 'should' }, { label: 'must' }]
};
const withActive = (active: string[]) => ({ ...SCALE, active });
const markerTarget = (html: string) => {
    const m = html.match(/data-ref="marker" data-target="([\d.]+)"/);
    return m ? Number(m[1]) : null;
};
const count = (html: string, needle: string) => html.split(needle).length - 1;

test.describe('scale', () => {
    test('the marker points at the middle of the active word', () => {
        // 5 equal columns: the 5th word is centred at 90%.
        expect(markerTarget(visuals.render(withActive(['must'])))).toBe(90);
        expect(markerTarget(visuals.render(withActive(["can't"])))).toBe(10);
    });

    test('neighbouring active words share one marker between them', () => {
        expect(markerTarget(visuals.render(withActive(['might', 'may'])))).toBe(40);
    });

    test('words far apart are highlighted without a marker, so it never points at a word in between', () => {
        const html = visuals.render(withActive(["can't", 'must']));
        expect(markerTarget(html)).toBeNull();
        expect(count(html, 'data-active="true"')).toBe(2);
    });

    test('a scale without an active word has no marker and no highlight', () => {
        const html = visuals.render(SCALE);
        expect(markerTarget(html)).toBeNull();
        expect(count(html, 'data-active="true"')).toBe(0);
    });

    test('the marker starts at the left edge and is moved by mount()', () => {
        expect(visuals.render(withActive(['must']))).toContain('style="left:0%"');
    });

    test('with reduced motion the marker is already in place', () => {
        const still = loadVisuals(true);
        expect(still.render(withActive(['must']))).toContain('style="left:90%"');
    });

    test('a text alternative lists the words and the active one', () => {
        const html = visuals.render(withActive(['must']));
        expect(html).toMatch(/aria-label="Certainty: No → Yes\. can&#39;t, might, may, should, must\. Тут: must\."/);
    });
});

test.describe('timeline', () => {
    const spec = {
        type: 'timeline', title: 'Past', marks: [
            { kind: 'span', from: 10, to: 40, label: 'I was cooking' },
            { kind: 'point', at: 28, label: 'the phone rang' }
        ]
    };

    test('draws one row per mark with its label', () => {
        const html = visuals.render(spec);
        expect(count(html, 'data-testid="visual-timeline-mark"')).toBe(2);
        expect(html).toContain('I was cooking');
        expect(html).toContain('left:10%;width:30%');
    });

    test('marks "now" at 50% unless told otherwise', () => {
        expect(visuals.render(spec)).toMatch(/border-dashed[^"]*" style="left:50%"/);
        expect(visuals.render({ ...spec, now: 70 })).toMatch(/border-dashed[^"]*" style="left:70%"/);
    });
});

test.describe('transform', () => {
    const spec = {
        type: 'transform', title: 'Inversion', fromLabel: 'Normal', toLabel: 'Inverted',
        from: ['I', 'have', 'never', 'seen <it>'],
        to: [{ t: 'Never', k: 'never', hl: true }, { t: 'have', hl: true }, 'I', 'seen <it>']
    };

    test('starts with the first sentence and a button for the second', () => {
        const html = visuals.render(spec);
        const row = html.match(/data-testid="visual-transform-row"[^>]*>([\s\S]*?)<\/div>/)![1];
        expect(row.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()).toBe('I have never seen &lt;it&gt;');
        expect(html).toContain('▶ Inverted');
    });

    test('words are keyed so the same word can move', () => {
        expect(visuals.tokenKey('have')).toBe('have');
        expect(visuals.tokenKey({ t: 'Never', k: 'never' })).toBe('never');
        expect(visuals.tokenKey({ t: 'have' })).toBe('have');
    });

    test('a text alternative contains both sentences, escaped', () => {
        expect(visuals.render(spec)).toContain('aria-label="Normal: I have never seen &lt;it&gt; → Inverted: Never have I seen &lt;it&gt;"');
    });
});

test.describe('nested', () => {
    const spec = {
        type: 'nested', title: 'Time', active: 'at', layers: [
            { label: 'in', note: 'period' }, { label: 'on', note: 'day' }, { label: 'at', note: 'moment' }
        ]
    };

    test('puts every layer inside the previous one and marks the active layer', () => {
        const html = visuals.render(spec);
        expect(count(html, 'data-testid="visual-nested-layer"')).toBe(3);
        expect(count(html, 'data-active="true"')).toBe(1);
        expect(html.indexOf('data-active="true"')).toBeGreaterThan(html.indexOf('>on<'));
    });
});

test.describe('render', () => {
    test('renders a list of visuals in order and skips unknown types', () => {
        const html = visuals.render([SCALE, { type: 'unknown', title: 'x' }, { ...SCALE, title: 'Second' }]);
        expect(count(html, 'data-visual="scale"')).toBe(2);
        expect(html.indexOf('Certainty')).toBeLessThan(html.indexOf('Second'));
    });

    test('nothing to render gives an empty string', () => {
        expect(visuals.render(undefined)).toBe('');
        expect(visuals.render(null)).toBe('');
    });
});
