/**
 * Personal vocabulary: turns a list of words into a ready topic part —
 * the word list, trainer questions and "write it yourself" tasks — so a word is added once,
 * in one place, and is practised everywhere (including the daily mix).
 *
 * Entry (data/topics/vocab-*.js):
 *   { n,        — stable number, unique within the topic: progress is stored by it, never reuse one
 *     en,       — the word or phrase as it is learnt: 'come across', 'be fond of'
 *     pos,      — 'verb' | 'noun' | 'adj' | 'adv' | 'phrase' | 'linker'
 *     ua,       — translation
 *     note,     — when and how it is used, in Ukrainian
 *     ex,       — example; the practised form is marked: 'I [[came across]] an old bug.'
 *     exUa,     — translation of the example
 *     ctx,      — a short situation in Ukrainian, unique within the topic
 *     alt?,     — other accepted spellings of the marked form, for the write task
 *     syn? }    — near-synonyms share a key, so one is never offered as a "wrong" option for another
 *
 * Pure functions, no DOM: also loaded by the Node tests.
 */
(function (EP) {
    'use strict';

    const MARK = /\[\[(.+?)\]\]/;

    const POS_LABELS = {
        verb: 'дієслово',
        noun: 'іменник',
        adj: 'прикметник',
        adv: 'прислівник',
        phrase: 'вираз',
        linker: 'зв\'язка'
    };

    /** The form practised in the example ('came across'), and the sentence with a blank. */
    function split(entry) {
        const m = entry.ex.match(MARK);
        if (!m) throw new Error(`vocab #${entry.n} "${entry.en}": mark the practised form in ex with [[…]]`);
        return { form: m[1], sentence: entry.ex.replace(MARK, '___'), plain: entry.ex.replace(MARK, '$1') };
    }

    /** Small deterministic hash: the same word always gets the same options in the same order. */
    function hash(text) {
        let h = 2166136261;
        for (let i = 0; i < text.length; i++) {
            h ^= text.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return h >>> 0;
    }

    /**
     * Three wrong options: other words of the same part of speech first (so grammar does not
     * give the answer away), then any other words of the topic.
     */
    function distractors(entry, all, count = 3) {
        const own = split(entry).form.toLowerCase();
        const seed = hash(entry.en);
        const rank = e => (hash(e.en) ^ seed) >>> 0;
        const others = all
            .filter(e => e !== entry)
            .map(e => ({ e, form: split(e).form }))
            .filter(o => o.form.toLowerCase() !== own)
            .filter(o => !(entry.syn && o.e.syn === entry.syn));
        const same = others.filter(o => o.e.pos === entry.pos).sort((a, b) => rank(a.e) - rank(b.e));
        const rest = others.filter(o => o.e.pos !== entry.pos).sort((a, b) => rank(a.e) - rank(b.e));
        const picked = [];
        for (const o of [...same, ...rest]) {
            if (picked.length >= count) break;
            if (!picked.some(p => p.toLowerCase() === o.form.toLowerCase())) picked.push(o.form);
        }
        return picked;
    }

    const label = entry => `${entry.en} — ${entry.ua}`;

    /**
     * Options take the case of the blank's position: capitalised at the start of a sentence,
     * lower case inside it — otherwise "What with" in the middle of a sentence gives itself away.
     * The pronoun I stays capital.
     */
    function fitCase(option, atStart) {
        if (atStart) return option.charAt(0).toUpperCase() + option.slice(1);
        return /^I\b/.test(option) ? option : option.charAt(0).toLowerCase() + option.slice(1);
    }

    function question(entry, all) {
        const { form, sentence } = split(entry);
        const wrong = distractors(entry, all);
        const correct = hash(`${entry.en}#pos`) % (wrong.length + 1);
        const atStart = /^\s*___/.test(sentence) || /[.!?]\s+___/.test(sentence);
        const options = [...wrong];
        options.splice(correct, 0, form);
        options.forEach((o, i) => { options[i] = fitCase(o, atStart); });
        return {
            id: entry.n,
            type: entry.pos,
            category: label(entry),
            context: entry.ctx,
            sentence,
            translation: entry.exUa,
            options,
            correct,
            tenseName: entry.en,
            explanation: entry.note
        };
    }

    function task(entry) {
        const { form, sentence } = split(entry);
        const words = form.split(/\s+/).length;
        return {
            id: `w${entry.n}`,
            category: label(entry),
            context: entry.ctx,
            sentence,
            verb: entry.ua,
            translation: entry.exUa,
            answers: [form, ...(entry.alt || [])],
            hint: `Починається на «${form.slice(0, 2)}…», ${words === 1 ? 'одне слово' : `слів: ${words}`}. ${entry.en !== form ? `Словникова форма — ${entry.en}.` : ''}`.trim(),
            explanation: `${label(entry)}. ${entry.note}`
        };
    }

    /** Trainer filters by part of speech, only for the parts of speech the topic has. */
    function filters(entries) {
        return Object.keys(POS_LABELS)
            .filter(pos => entries.some(e => e.pos === pos))
            .map(pos => ({ id: pos, label: POS_LABELS[pos], match: { type: pos } }));
    }

    EP.vocab = {
        POS_LABELS,
        split,
        distractors,
        fitCase,

        /**
         * Everything a vocabulary topic needs: spread the result into EP.registerTopic({...}).
         * @param entries the word list
         * @param opts { intro? } — text above the word list
         */
        build(entries, opts = {}) {
            return {
                modules: ['words', 'trainer', 'write'],
                words: { tabLabel: '📒 Слова', intro: opts.intro, entries },
                trainer: { tabLabel: '🎯 Тренажер', filters: filters(entries), questions: entries.map(e => question(e, entries)) },
                write: {
                    tabLabel: '✍️ Написати',
                    intro: {
                        label: '✍️ Згадай слово',
                        html: [
                            'У дужках — значення українською. Впиши англійське слово в тій формі, якої вимагає речення.',
                            'Не пам\'ятаєш — натисни «Підказка»: покаже перші літери й кількість слів.'
                        ]
                    },
                    tasks: entries.map(task)
                }
            };
        }
    };
})(window.EP = window.EP || {});
