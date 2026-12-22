/**
 * Topic: Inversion (auxiliary before the subject for emphasis and formal style).
 *
 * This file holds CONTENT ONLY. Rendering logic lives in assets/js/modules/*.
 * HTML fields (exampleEn, leftExample, rightExample, intro.html) are inserted as markup;
 * every other field is rendered as plain text.
 */
(function () {
    // Highlight styles (full class names so Tailwind can find them).
    const HL = 'text-sky-300 underline decoration-2 underline-offset-4';
    const MARK_LEFT = 'bg-sky-200 dark:bg-sky-900/80 dark:text-sky-200 px-1 rounded';
    const MARK_RIGHT = 'bg-emerald-200 dark:bg-emerald-900/80 dark:text-emerald-200 px-1 rounded';

    const h = text => `<span class="${HL}">${text}</span>`;
    const L = text => `<mark class="${MARK_LEFT}">${text}</mark>`;
    const R = text => `<mark class="${MARK_RIGHT}">${text}</mark>`;

    const CELL = 'px-2.5 py-2 rounded-xl text-xs';
    const schemeHtml = `
        <div class="mt-3 flex flex-wrap items-center gap-1.5 text-xs font-semibold" data-testid="inversion-scheme">
            <span class="${CELL} bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200">Never / Only then / Had…</span>
            <span class="text-slate-400">→</span>
            <span class="${CELL} bg-violet-100 text-violet-800 dark:bg-violet-900/60 dark:text-violet-200">допоміжне (have / do / did / was / should)</span>
            <span class="text-slate-400">→</span>
            <span class="${CELL} bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-200">підмет</span>
            <span class="text-slate-400">→</span>
            <span class="${CELL} bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200">дієслово</span>
        </div>
        <p class="mt-3 text-sm">Як у питанні: <i>Have I ever seen…?</i> → <b><i>Never have I seen…</i></b>.</p>`;

    // A gentle start: the inversion is built in the same 3 steps every time, so learn them first.
    const STEP = 'flex gap-2.5 items-start';
    const NUM = 'shrink-0 w-6 h-6 rounded-lg bg-indigo-600 text-white text-xs font-bold flex items-center justify-center';
    const startHtml = `
        <div class="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-indigo-100 dark:border-indigo-900/60 space-y-2.5 text-sm" data-testid="inversion-start">
            <div class="font-bold text-slate-900 dark:text-white">🪜 Збираємо інверсію за 3 кроки</div>
            <div class="${STEP}"><span class="${NUM}">1</span><span>Звичайне речення: <i>I <b>rarely</b> work late.</i></span></div>
            <div class="${STEP}"><span class="${NUM}">2</span><span>Слово-тригер — на початок: <i><b>Rarely</b> … I work late.</i></span></div>
            <div class="${STEP}"><span class="${NUM}">3</span><span>Далі як у питанні: допоміжне + підмет. Немає допоміжного — бери <b>do / does / did</b>: <i><b>Rarely do I work</b> late.</i></span></div>
        </div>`;
    const orderHtml = `
        <div class="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-indigo-100 dark:border-indigo-900/60 text-sm" data-testid="inversion-order">
            <div class="font-bold text-slate-900 dark:text-white mb-1.5">🌱 Вчи в такому порядку — від легкого до складного</div>
            <ol class="list-decimal pl-5 space-y-1">
                <li><b>So do I / Neither am I</b> — коротка розмовна інверсія, ти вже її чуєш щодня.</li>
                <li><b>Never / Rarely / Seldom</b> + допоміжне + підмет.</li>
                <li><b>Had I / Should you / Were I</b> — умовні речення без if.</li>
                <li><b>Only when / Not until / No sooner / Hardly / Scarcely</b> — найскладніше, залиш наостанок.</li>
            </ol>
            <p class="mt-2 text-xs text-slate-500 dark:text-slate-400">У тренажері є фільтр «🌱 Для початку» — тільки прості питання.</p>
        </div>`;

    // Memory pictures (rendered by assets/js/core/visuals.js).
    const tl = (title, marks, caption) => ({ type: 'timeline', title, marks, caption });
    const tr = (title, fromLabel, from, toLabel, to, caption) => ({ type: 'transform', title, fromLabel, from, toLabel, to, caption });
    /** A word of a transform: same `k` in both sentences = the same word moving. */
    const T = (t, k, hl) => ({ t, k: k || t, hl: !!hl });
    const at = (scale, active, caption) => Object.assign({}, scale, { active }, caption ? { caption } : {});

    const inv = (title, from, to, caption) => tr(title, 'Звичайно', from, 'Інверсія', to, caption);
    const NEVER = inv('Never вперед — і порядок як у питанні', [T('I'), T('have'), T('never'), T('seen'), T('such a mess.')],
        [T('Never', 'never', true), T('have', 'have', true), T('I'), T('seen'), T('such a mess.')],
        'Заперечне слово на початку → далі допоміжне + підмет, як у питанні.');
    const HAD_I = inv('If зникає, had виходить уперед', [T('If', 'if'), T('I'), T('had'), T('known,'), T('I would have come.')],
        [T('Had', 'had', true), T('I'), T('known,'), T('I would have come.')]);
    const SHOULD_YOU = inv('Should you = If you', [T('If', 'if'), T('you'), T('have'), T('any questions,'), T('call me.')],
        [T('Should', 'should', true), T('you'), T('have'), T('any questions,'), T('call me.')]);
    const SO_DO_I = tr('Я теж', 'Звичайно', [T('I'), T('do'), T('too.', 'too')], 'Інверсія', [T('So', 'so', true), T('do', 'do', true), T('I.', 'I')]);

    // -------------------------------------------------------------
    // 1. OVERVIEW: grouped by what triggers the inversion
    // -------------------------------------------------------------
    const ITEMS = [
        {
            id: 'never', column: 'negative',
            visual: NEVER,
            name: 'Never / Rarely / Seldom', short: 'Ніколи / рідко',
            flow: [{ label: 'Початок', value: 'Never, Rarely, Seldom' }, { label: 'Далі', value: 'aux + S + V' }],
            formula: [
                { label: 'Звичайно', value: 'I have never seen such a mess.' },
                { label: 'Інверсія', value: 'Never have I seen such a mess.' }
            ],
            essence: 'Підкреслити, що щось трапляється дуже рідко або ніколи.',
            nuance: 'Без допоміжного — додаємо do / does / did: «Rarely does she make mistakes». Звучить емоційно або книжно, у чаті — рідко.',
            markers: ['Never have I…', 'Rarely do we…', 'Seldom does it…', 'Never before…'],
            scenarioTag: 'Ретро',
            exampleEn: `${h('Never have I seen')} such a smooth release!`,
            exampleUa: 'Ніколи не бачив такого гладкого релізу!',
            exampleWhy: 'Never на початку → have + I + seen.'
        },
        {
            id: 'not_only', column: 'negative',
            visual: inv('Not only вперед', [T('She', 'she'), T('is', 'is'), T('not only', 'no'), T('smart,', 'smart'), T('but also kind.', 'b')], [T('Not only', 'no', true), T('is', 'is', true), T('she', 'she'), T('smart,', 'smart'), T('but she is also kind.', 'b')]),
            name: 'Not only … but also', short: 'Не лише …, а й',
            flow: [{ label: 'Перша частина', value: 'інверсія' }, { label: 'Друга', value: 'звичайний порядок + also' }],
            formula: [
                { label: 'Форма', value: 'Not only + aux + S + V, but S + also + V' },
                { label: 'Приклад', value: 'Not only did he fix it, but he also wrote tests.' }
            ],
            essence: 'Додати друге, ще вагоміше досягнення чи проблему.',
            nuance: 'Інверсія тільки в першій частині. Друга — звичайна: «but he also…». Чудово для резюме й рекомендацій.',
            markers: ['Not only did…', 'but also', 'but … as well'],
            scenarioTag: 'Рекомендація',
            exampleEn: `${h('Not only did she find')} the bug, but she also fixed it.`,
            exampleUa: 'Вона не лише знайшла баг, а й виправила його.',
            exampleWhy: 'Not only на початку → did + she + find.'
        },
        {
            id: 'no_sooner', column: 'negative',
            name: 'No sooner … than / Hardly … when', short: 'Ледве … як',
            flow: [{ label: 'Час', value: 'Past Perfect' }, { label: 'Пари', value: 'no sooner → than · hardly → when' }],
            formula: [
                { label: 'No sooner', value: 'No sooner had I merged the PR than CI failed.' },
                { label: 'Hardly', value: 'Hardly had we started when the alarm went off.' }
            ],
            essence: 'Одна подія сталася одразу після іншої — «тільки-но…, як…».',
            nuance: 'Не плутай пари: no sooner — THAN, hardly / scarcely — WHEN. Перша частина в Past Perfect.',
            markers: ['No sooner had…than', 'Hardly had…when', 'Scarcely had…when'],
            scenarioTag: 'Деплой',
            exampleEn: `${h('No sooner had I merged')} the PR than CI went red.`,
            exampleUa: 'Тільки-но я змерджив PR, як CI став червоним.',
            exampleWhy: 'No sooner + had + I + V3 … than.'
        },
        {
            id: 'under_no_circumstances', column: 'negative',
            name: 'Under no circumstances / At no time', short: 'За жодних обставин / ніколи',
            flow: [{ label: 'Стиль', value: 'офіційні правила' }, { label: 'Далі', value: 'aux + S + V' }],
            formula: [
                { label: 'Правило', value: 'Under no circumstances should you share passwords.' },
                { label: 'Звіт', value: 'At no time was user data exposed.' }
            ],
            essence: 'Сувора заборона або категоричне заперечення в офіційному тексті.',
            nuance: 'Ідеально для політик безпеки й пост-мортемів: «At no time was customer data at risk».',
            markers: ['Under no circumstances', 'At no time', 'On no account', 'In no way'],
            scenarioTag: 'Безпека',
            exampleEn: `${h('Under no circumstances should you')} commit API keys.`,
            exampleUa: 'За жодних обставин не комітьте API-ключі.',
            exampleWhy: 'Під забороною на початку → should + you.'
        },
        {
            id: 'only_then', column: 'only',
            name: 'Only then / Only when / Only after', short: 'Лише тоді / лише коли',
            flow: [{ label: 'Інверсія', value: 'в головній частині' }, { label: 'Не в', value: 'when-частині' }],
            formula: [
                { label: 'Форма', value: 'Only when + S + V, aux + S + V' },
                { label: 'Приклад', value: 'Only when I read the logs did I see the error.' }
            ],
            essence: 'Підкреслити, що щось стало можливим лише за певної умови чи в певний момент.',
            nuance: 'Інвертується друга (головна) частина: «Only after the release did we notice…» — не «Only after did the release…».',
            markers: ['Only then', 'Only when', 'Only after', 'Only by'],
            scenarioTag: 'Пост-мортем',
            exampleEn: `Only after the release ${h('did we notice')} the memory leak.`,
            exampleUa: 'Лише після релізу ми помітили витік пам\'яті.',
            exampleWhy: 'Only after… → інверсія в головній частині: did + we + notice.'
        },
        {
            id: 'not_until', column: 'only',
            name: 'Not until', short: 'Лише коли, не раніше ніж',
            flow: [{ label: 'Зміст', value: '= only when' }, { label: 'Інверсія', value: 'в головній частині' }],
            formula: [
                { label: 'Звичайно', value: 'I didn\'t understand it until I read the logs.' },
                { label: 'Інверсія', value: 'Not until I read the logs did I understand it.' }
            ],
            essence: 'Підкреслити момент, до якого нічого не відбувалося.',
            nuance: 'Заперечення переходить у not until, тому друга частина стверджувальна: did I understand (не didn\'t).',
            markers: ['Not until', 'did I realise', 'did we know'],
            scenarioTag: 'Дебаг',
            exampleEn: `Not until I checked the logs ${h('did I understand')} what had happened.`,
            exampleUa: 'Лише перевіривши логи, я зрозумів, що сталося.',
            exampleWhy: 'Not until… → did + I + understand.'
        },
        {
            id: 'little_did', column: 'only',
            name: 'Little did I know', short: 'Я й гадки не мав',
            flow: [{ label: 'Зміст', value: 'не знав (а це важливо)' }, { label: 'Стиль', value: 'історії, сторітелінг' }],
            formula: [
                { label: 'Форма', value: 'Little did + S + know / realise / think' },
                { label: '≈', value: 'I had no idea that…' }
            ],
            essence: 'Драматичний поворот в історії: «я й не здогадувався, що…».',
            nuance: 'Little тут = «зовсім не». Дуже живий спосіб почати історію на співбесіді чи в блозі.',
            markers: ['Little did I know', 'Little did they realise', 'Little did we think'],
            scenarioTag: 'Історія',
            exampleEn: `${h('Little did I know')} that this bug would change my career.`,
            exampleUa: 'Я й гадки не мав, що цей баг змінить мою кар\'єру.',
            exampleWhy: 'Little на початку → did + I + know.'
        },
        {
            id: 'had_i', column: 'conditional',
            visual: HAD_I,
            name: 'Had I known = If I had known', short: 'Якби я знав (минуле)',
            flow: [{ label: 'Замість', value: 'If + had' }, { label: 'Тип', value: 'Third Conditional' }],
            formula: [
                { label: 'Звичайно', value: 'If I had known, I would have told you.' },
                { label: 'Інверсія', value: 'Had I known, I would have told you.' }
            ],
            essence: 'Формальний Third Conditional без if: про минуле, яке вже не змінити.',
            nuance: 'If зникає, had стає першим. Заперечення: «Had I not known…» (не «Hadn\'t I known»).',
            markers: ['Had I known', 'Had we tested', 'Had it not been for'],
            scenarioTag: 'Ретро',
            exampleEn: `${h('Had we tested')} on Safari, we would have found the bug.`,
            exampleUa: 'Якби ми протестували в Safari, ми б знайшли баг.',
            exampleWhy: 'If we had tested → Had we tested.'
        },
        {
            id: 'should_you', column: 'conditional',
            visual: SHOULD_YOU,
            name: 'Should you = If you', short: 'Якщо раптом',
            flow: [{ label: 'Замість', value: 'If you + V' }, { label: 'Стиль', value: 'ввічливо, листи' }],
            formula: [
                { label: 'Звичайно', value: 'If you have any questions, contact me.' },
                { label: 'Інверсія', value: 'Should you have any questions, contact me.' }
            ],
            essence: 'Дуже ввічлива умова в майбутньому, «якщо раптом».',
            nuance: 'Класика ділових листів: «Should you need any further information, please let me know». Після should — базова форма.',
            markers: ['Should you need', 'Should you have', 'Should anything go wrong'],
            scenarioTag: 'Лист клієнту',
            exampleEn: `${h('Should you need')} any help, feel free to contact me.`,
            exampleUa: 'Якщо раптом знадобиться допомога, звертайтеся.',
            exampleWhy: 'If you need → Should you need.'
        },
        {
            id: 'were_i', column: 'conditional',
            visual: inv('Were I = If I were', [T('If', 'if'), T('I'), T('were'), T('you,'), T("I'd accept.")], [T('Were', 'were', true), T('I'), T('you,'), T("I'd accept.")]),
            name: 'Were I = If I were', short: 'Якби я (зараз)',
            flow: [{ label: 'Замість', value: 'If I were' }, { label: 'Тип', value: 'Second Conditional' }],
            formula: [
                { label: 'Звичайно', value: 'If I were you, I would accept.' },
                { label: 'Інверсія', value: 'Were I you, I would accept.' }
            ],
            essence: 'Формальний Second Conditional без if: уявна ситуація зараз.',
            nuance: 'Тільки were (не was), навіть для I / he / she. Розмовне «If I were you» звучить природніше — інверсія для письма.',
            markers: ['Were I you', 'Were it not for', 'Were we to…'],
            scenarioTag: 'Порада',
            exampleEn: `${h('Were I')} in your position, I would ask for a raise.`,
            exampleUa: 'Якби я був на твоєму місці, я б попросив підвищення.',
            exampleWhy: 'If I were → Were I.'
        },
        {
            id: 'so_do_i', column: 'short',
            visual: SO_DO_I,
            name: 'So do I', short: 'Я теж (+)',
            flow: [{ label: 'Згода з', value: 'стверджувальним' }, { label: 'Допоміжне', value: 'те саме, що в репліці' }],
            formula: [
                { label: 'Форма', value: 'So + aux + S' },
                { label: 'Приклади', value: 'I love it. — So do I. · I\'m tired. — So am I.' }
            ],
            essence: 'Коротко сказати «я теж» у розмові.',
            nuance: 'Допоміжне копіює репліку: am → am, have → have, can → can, просте дієслово → do / does / did. Розмовна альтернатива: «Me too».',
            markers: ['So do I', 'So am I', 'So have I', 'So did we', 'Me too'],
            scenarioTag: 'Кава',
            exampleEn: `“I love Fridays.” — “${h('So do I')}!”`,
            exampleUa: '«Обожнюю п\'ятниці». — «Я теж!»',
            exampleWhy: 'Love — просте дієслово → So do I.'
        },
        {
            id: 'neither_do_i', column: 'short',
            name: 'Neither do I / Nor do I', short: 'Я теж ні (−)',
            flow: [{ label: 'Згода з', value: 'запереченням' }, { label: 'Без', value: 'not: Neither do I' }],
            formula: [
                { label: 'Форма', value: 'Neither / Nor + aux + S' },
                { label: 'Приклади', value: 'I can\'t. — Neither can I. · I\'m not ready. — Neither am I.' }
            ],
            essence: 'Сказати «я теж ні».',
            nuance: 'Neither вже заперечне — допоміжне стверджувальне: «Neither do I», не «Neither don\'t I». Розмовне: «Me neither».',
            markers: ['Neither do I', 'Nor can I', 'Neither have I', 'Me neither'],
            scenarioTag: 'Мітинг',
            exampleEn: `“I'm not ready for the demo.” — “${h('Neither am I')}.”`,
            exampleUa: '«Я не готовий до демо». — «Я теж ні».',
            exampleWhy: 'Заперечення з am → Neither am I.'
        },
        {
            id: 'here_comes', column: 'short',
            name: 'Here comes / There goes', short: 'Ось і…',
            flow: [{ label: 'Що', value: 'щось з\'являється / зникає' }, { label: 'Займенник', value: 'Here it comes (без інверсії)' }],
            formula: [
                { label: 'Іменник', value: 'Here comes the bus! · There goes our weekend.' },
                { label: 'Займенник', value: 'Here it comes! · There she goes.' }
            ],
            essence: 'Жива розмовна інверсія після here / there.',
            nuance: 'З іменником — інверсія (Here comes the bus), із займенником — ні (Here it comes). «There goes my weekend» — іронічне «прощавай, вихідні».',
            markers: ['Here comes…', 'There goes…', 'Here it is', 'Here you are'],
            scenarioTag: 'Пізній баг',
            exampleEn: `A critical bug on Friday evening? ${h('There goes')} my weekend.`,
            exampleUa: 'Критичний баг у п\'ятницю ввечері? Прощавайте, вихідні.',
            exampleWhy: 'There + дієслово + іменник → There goes my weekend.'
        },
        {
            id: 'so_adj', column: 'short',
            name: 'So + прикметник + was … that', short: 'Настільки …, що',
            flow: [{ label: 'Початок', value: 'So tired / So big' }, { label: 'Далі', value: 'be + S + that…' }],
            formula: [
                { label: 'Звичайно', value: 'She was so tired that she fell asleep.' },
                { label: 'Інверсія', value: 'So tired was she that she fell asleep.' }
            ],
            essence: 'Емоційне підсилення ступеня: «настільки…, що…».',
            nuance: 'Літературний стиль. У розмові — звичайний порядок. Схожа модель: «Such was the demand that…».',
            markers: ['So tired was she', 'So big was the', 'Such was'],
            scenarioTag: 'Нічний реліз',
            exampleEn: `${h('So tired was she')} that she fell asleep at her desk.`,
            exampleUa: 'Вона так втомилася, що заснула за столом.',
            exampleWhy: 'So + прикметник на початку → was + she.'
        }
    ];

    // -------------------------------------------------------------
    // 2. VERSUS
    // -------------------------------------------------------------
    const VERSUS_PAIRS = [
        {
            id: 'normal_vs_inverted',
            visual: NEVER,
            title: 'I have never seen vs Never have I seen',
            subtitle: 'Нейтрально чи з емоцією?',
            leftName: 'Звичайний порядок', leftTag: 'Нейтрально, розмова',
            leftRule: 'Підмет → допоміжне → never → дієслово.',
            leftExample: `${L('I have never seen')} such a fast build.`,
            leftUa: 'Я ніколи не бачив такої швидкої збірки.',
            rightName: 'Інверсія', rightTag: 'Наголос, письмо, промови',
            rightRule: 'Never на початок, далі — порядок як у питанні.',
            rightExample: `${R('Never have I seen')} such a fast build.`,
            rightUa: 'Ніколи ще я не бачив такої швидкої збірки!',
            lifehack: 'Зміст той самий — змінюється тон. У Slack пиши звичайно, у презентації чи есе інверсія звучить сильно.'
        },
        {
            id: 'if_had_vs_had',
            visual: HAD_I,
            title: 'If I had known vs Had I known',
            subtitle: 'Third Conditional без if',
            leftName: 'If I had known', leftTag: 'Звичайно',
            leftRule: 'Стандартна умова про минуле.',
            leftExample: `${L('If I had known')}, I would have come.`,
            leftUa: 'Якби я знав, я б прийшов.',
            rightName: 'Had I known', rightTag: 'Формально',
            rightRule: 'If зникає, had виходить на перше місце.',
            rightExample: `${R('Had I known')}, I would have come.`,
            rightUa: 'Якби я знав, я б прийшов.',
            lifehack: 'Так само: If I were → Were I; If you should need → Should you need. Інверсія = «if сховався».'
        },
        {
            id: 'if_you_vs_should_you',
            visual: SHOULD_YOU,
            title: 'If you need vs Should you need',
            subtitle: 'Ввічливість у листах',
            leftName: 'If you need', leftTag: 'Звичайно',
            leftRule: 'Нейтральна умова.',
            leftExample: `${L('If you need')} anything, let me know.`,
            leftUa: 'Якщо щось знадобиться — скажи.',
            rightName: 'Should you need', rightTag: 'Офіційно, ввічливо',
            rightRule: '«Якщо раптом» — менш імовірно, більш ввічливо.',
            rightExample: `${R('Should you need')} anything, please let me know.`,
            rightUa: 'Якщо раптом щось знадобиться, будь ласка, повідомте.',
            lifehack: 'Готова фраза для кінця листа клієнту: «Should you have any questions, please do not hesitate to contact me».'
        },
        {
            id: 'so_vs_neither',
            title: 'So do I vs Neither do I',
            subtitle: 'Я теж (+) чи я теж ні (−)?',
            leftName: 'So + aux + I', leftTag: 'Згода зі ствердженням',
            leftRule: 'Співрозмовник сказав щось позитивне.',
            leftExample: `“I like remote work.” — “${L('So do I')}.”`,
            leftUa: '«Мені подобається віддалена робота». — «Мені теж».',
            rightName: 'Neither + aux + I', rightTag: 'Згода із запереченням',
            rightRule: 'Співрозмовник сказав щось із not / never.',
            rightExample: `“I don't like open spaces.” — “${R('Neither do I')}.”`,
            rightUa: '«Я не люблю опенспейси». — «Я теж ні».',
            lifehack: 'Допоміжне — дзеркало репліки: I\'ve been → So have I; I can\'t → Neither can I; she went → So did I.'
        },
        {
            id: 'only_when_position',
            title: 'I realised only when… vs Only when… did I realise',
            subtitle: 'Де стоїть «only»?',
            leftName: 'Only в кінці', leftTag: 'Без інверсії',
            leftRule: 'Якщо only when стоїть після головної частини — порядок звичайний.',
            leftExample: `${L('I realised')} the problem only when I read the logs.`,
            leftUa: 'Я зрозумів проблему лише тоді, коли прочитав логи.',
            rightName: 'Only на початку', rightTag: 'Інверсія в головній частині',
            rightRule: 'Only when … виноситься вперед — головна частина інвертується.',
            rightExample: `Only when I read the logs ${R('did I realise')} the problem.`,
            rightUa: 'Лише прочитавши логи, я зрозумів проблему.',
            lifehack: 'Інверсія лише тоді, коли «тригер» стоїть на ПОЧАТКУ речення. Той самий зміст у кінці — звичайний порядок.'
        },
        {
            id: 'no_sooner_vs_hardly',
            title: 'No sooner … than vs Hardly … when',
            subtitle: 'Не переплутай пару',
            leftName: 'No sooner … than', leftTag: 'Порівняльне «sooner» → than',
            leftRule: 'Як у порівнянні: sooner than.',
            leftExample: `${L('No sooner had')} we started ${L('than')} the power went out.`,
            leftUa: 'Тільки-но ми почали, як зникло світло.',
            rightName: 'Hardly … when', rightTag: 'Hardly / Scarcely → when',
            rightRule: '«Ледве…, коли…».',
            rightExample: `${R('Hardly had')} we started ${R('when')} the power went out.`,
            rightUa: 'Ледве ми почали, як зникло світло.',
            lifehack: 'sooner — порівняльний ступінь, а після порівняльного завжди than. Hardly — не порівняння, тому when.'
        }
    ];

    // -------------------------------------------------------------
    // 3. TRAINER QUESTIONS (24 REAL-LIFE SITUATIONS)
    // -------------------------------------------------------------
    const QUESTIONS_DB = [
        {
            id: 1, type: 'negative', tricky: false, category: 'Never',
            context: 'Відкриваєш дизайн нового екрана й жахаєшся.',
            sentence: 'Never ___ such a confusing UI!',
            translation: 'Ніколи я не бачив такого заплутаного інтерфейсу!',
            options: ['have I seen', 'I have seen', 'I saw', 'did I saw'], correct: 0, tenseName: 'Never have I…',
            explanation: 'Never на початку → допоміжне перед підметом: have I seen.', visualHint: 'Never + aux + S + V'
        },
        {
            id: 2, type: 'negative', tricky: false, category: 'Not only',
            context: 'Скаржишся на колегу, який запізнився на демо.',
            sentence: 'Not only ___ late, but he also forgot his laptop.',
            translation: 'Він не лише запізнився, а й забув ноутбук.',
            options: ['was he', 'he was', 'did he', 'he did'], correct: 0, tenseName: 'Not only + aux + S',
            explanation: 'He was late → інверсія з be: was he.', visualHint: 'Not only was he…'
        },
        {
            id: 3, type: 'negative', tricky: true, category: 'Rarely + do',
            context: 'Хвалиш стабільність продукту в звіті.',
            sentence: 'Rarely ___ critical bugs in production.',
            translation: 'Ми рідко бачимо критичні баги в продакшні.',
            options: ['do we see', 'we see', 'we do see', 'see we'], correct: 0, tenseName: 'Rarely do we…',
            explanation: 'Present Simple без допоміжного → додаємо do: do we see.', visualHint: 'немає aux → do / does / did'
        },
        {
            id: 4, type: 'negative', tricky: true, category: 'No sooner',
            context: 'Розповідаєш про невдалий мердж.',
            sentence: 'No sooner ___ the PR than CI went red.',
            translation: 'Тільки-но я змерджив PR, як CI став червоним.',
            options: ['had I merged', 'I had merged', 'did I merge', 'have I merged'], correct: 0, tenseName: 'No sooner had…',
            explanation: 'No sooner + Past Perfect з інверсією: had I merged … than.', visualHint: 'No sooner had S V3 … than'
        },
        {
            id: 5, type: 'negative', tricky: true, category: 'Hardly … when',
            context: 'Розповідаєш, як пройшло демо клієнту.',
            sentence: 'Hardly had we started the demo ___ the server crashed.',
            translation: 'Ледве ми почали демо, як сервер упав.',
            options: ['when', 'than', 'that', 'then'], correct: 0, tenseName: 'Hardly … when',
            explanation: 'Hardly … WHEN. Than — тільки для no sooner.', visualHint: 'hardly → when'
        },
        {
            id: 6, type: 'negative', tricky: false, category: 'Under no circumstances',
            context: 'Пишеш правила безпеки для команди.',
            sentence: 'Under no circumstances ___ share your password.',
            translation: 'За жодних обставин не діліться паролем.',
            options: ['should you', 'you should', 'you shouldn\'t', 'shouldn\'t you'], correct: 0, tenseName: 'Under no circumstances',
            explanation: 'Заперечення вже в «under no circumstances» → should you (без not).', visualHint: 'no → без not'
        },
        {
            id: 7, type: 'negative', tricky: false, category: 'At no time',
            context: 'Пишеш пост-мортем після інциденту.',
            sentence: 'At no time ___ customer data exposed.',
            translation: 'Дані клієнтів жодного разу не були під загрозою.',
            options: ['was', 'were', 'did', 'has'], correct: 0, tenseName: 'At no time was…',
            explanation: 'Passive: customer data was exposed → was customer data exposed. Data тут — однина.', visualHint: 'At no time + was + S'
        },
        {
            id: 8, type: 'negative', tricky: false, category: 'Only after',
            context: 'Аналізуєш, коли помітили проблему.',
            sentence: 'Only after the release ___ the memory leak.',
            translation: 'Лише після релізу ми помітили витік пам\'яті.',
            options: ['did we notice', 'we noticed', 'we did notice', 'noticed we'], correct: 0, tenseName: 'Only after … did we',
            explanation: 'Only after на початку → інверсія з did: did we notice.', visualHint: 'Only after … did S V'
        },
        {
            id: 9, type: 'negative', tricky: true, category: 'Not until',
            context: 'Розповідаєш, як нарешті знайшов причину збою.',
            sentence: 'Not until I read the logs ___ what had happened.',
            translation: 'Лише прочитавши логи, я зрозумів, що сталося.',
            options: ['did I understand', 'I understood', 'didn\'t I understand', 'understood I'], correct: 0, tenseName: 'Not until … did I',
            explanation: 'Not until → інверсія в головній частині, без другого not: did I understand.', visualHint: 'Not until … did S V'
        },
        {
            id: 10, type: 'negative', tricky: false, category: 'Little did I know',
            context: 'Починаєш кумедну історію на тімбілдингу.',
            sentence: 'Little ___ that the client was listening.',
            translation: 'Я й гадки не мав, що клієнт слухає.',
            options: ['did I know', 'I knew', 'knew I', 'I did know'], correct: 0, tenseName: 'Little did I know',
            explanation: 'Стала фраза: Little did I know…', visualHint: 'Little did I know'
        },
        {
            id: 11, type: 'negative', tricky: false, category: 'Only then',
            context: 'Розповідаєш, як колега зрозуміла масштаб проблеми.',
            sentence: 'Only then ___ how serious the bug was.',
            translation: 'Лише тоді вона зрозуміла, наскільки серйозним був баг.',
            options: ['did she realise', 'she realised', 'realised she', 'she did realise'], correct: 0, tenseName: 'Only then did…',
            explanation: 'Only then → did she realise.', visualHint: 'Only then + did + S + V'
        },
        {
            id: 12, type: 'conditional', tricky: false, category: 'Had I known',
            context: 'Шкодуєш на ретро, що не знав про дедлайн.',
            sentence: '___ about the deadline, I would have started earlier.',
            translation: 'Якби я знав про дедлайн, я б почав раніше.',
            options: ['Had I known', 'If I knew', 'Have I known', 'Did I know'], correct: 0, tenseName: 'Had I known',
            explanation: 'Третій тип умовних без if: If I had known → Had I known.', visualHint: 'If I had → Had I'
        },
        {
            id: 13, type: 'conditional', tricky: false, category: 'Should you',
            context: 'Закінчуєш лист клієнту.',
            sentence: '___ any questions, please contact me.',
            translation: 'Якщо у вас виникнуть питання, звертайтеся до мене.',
            options: ['Should you have', 'Should you having', 'Would you have', 'Should have you'], correct: 0, tenseName: 'Should you…',
            explanation: 'Should + підмет + базова форма: Should you have…', visualHint: 'Should + S + V'
        },
        {
            id: 14, type: 'conditional', tricky: true, category: 'Were I',
            context: 'Друг вагається, чи приймати офер.',
            sentence: '___ you, I would accept the offer.',
            translation: 'На твоєму місці я б прийняв офер.',
            options: ['Were I', 'Was I', 'Am I', 'Had I'], correct: 0, tenseName: 'Were I you',
            explanation: 'If I were you → Were I you. Тільки were, не was.', visualHint: 'If I were → Were I'
        },
        {
            id: 15, type: 'conditional', tricky: true, category: 'Had they … would have',
            context: 'Обговорюєте, як можна було уникнути інциденту.',
            sentence: 'Had they tested it properly, the bug ___.',
            translation: 'Якби вони нормально це протестували, баг би знайшли.',
            options: ['would have been found', 'would be found', 'will be found', 'was found'], correct: 0, tenseName: 'Third Conditional',
            explanation: 'Had they tested = If they had tested → друга частина would have + V3.', visualHint: 'Had … → would have V3'
        },
        {
            id: 16, type: 'short', tricky: false, category: 'So do I',
            context: 'Колега на кухні радіє кінцю тижня.',
            sentence: '“I love Fridays.” — “So ___ I!”',
            translation: '«Обожнюю п\'ятниці». — «Я теж!»',
            options: ['do', 'am', 'have', 'did'], correct: 0, tenseName: 'So do I',
            explanation: 'Love — Present Simple без допоміжного → do.', visualHint: 'So + do + I'
        },
        {
            id: 17, type: 'short', tricky: false, category: 'Neither am I',
            context: 'Колега хвилюється перед демо.',
            sentence: '“I\'m not ready for the demo.” — “Neither ___ I.”',
            translation: '«Я не готовий до демо». — «Я теж ні».',
            options: ['am', 'do', 'have', 'was'], correct: 0, tenseName: 'Neither am I',
            explanation: 'У репліці am → Neither am I.', visualHint: 'am → am'
        },
        {
            id: 18, type: 'short', tricky: true, category: 'Neither have I',
            context: 'Розмова про подорожі.',
            sentence: '“I\'ve never been to London.” — “Neither ___ I.”',
            translation: '«Я ніколи не був у Лондоні». — «Я теж».',
            options: ['have', 'do', 'am', 'did'], correct: 0, tenseName: 'Neither have I',
            explanation: 'I\'ve = I have, never — заперечення → Neither have I.', visualHint: 'have → have'
        },
        {
            id: 19, type: 'short', tricky: false, category: 'So did I',
            context: 'Обговорюєте минулу конференцію.',
            sentence: '“She went to the conference last week.” — “So ___ I.”',
            translation: '«Вона ходила на конференцію минулого тижня». — «Я теж».',
            options: ['did', 'do', 'was', 'went'], correct: 0, tenseName: 'So did I',
            explanation: 'Went — Past Simple → допоміжне did.', visualHint: 'V2 → did'
        },
        {
            id: 20, type: 'short', tricky: true, category: 'Neither can I',
            context: 'Обоє не можете відкрити спільний документ.',
            sentence: '“I can\'t open the file.” — “___ can I.”',
            translation: '«Я не можу відкрити файл». — «Я теж не можу».',
            options: ['Neither', 'So', 'Either', 'Also'], correct: 0, tenseName: 'Neither can I',
            explanation: 'Згода із запереченням → Neither can I. Either — тільки в кінці: «I can\'t either».', visualHint: '− → Neither'
        },
        {
            id: 21, type: 'grammar', tricky: false, category: 'Here comes',
            context: 'Стоїш на зупинці під дощем.',
            sentence: 'Finally! Here ___ the bus!',
            translation: 'Нарешті! Ось і автобус!',
            options: ['comes', 'come', 'is coming', 'does come'], correct: 0, tenseName: 'Here comes',
            explanation: 'Here + дієслово + іменник: Here comes the bus.', visualHint: 'Here + V + noun'
        },
        {
            id: 22, type: 'grammar', tricky: true, category: 'Never before',
            context: 'Чорна п\'ятниця, рекорд відвідувачів.',
            sentence: 'Never before ___ so many users online at once.',
            translation: 'Ще ніколи в нас не було стільки користувачів онлайн одночасно.',
            options: ['have we had', 'we have had', 'had we have', 'did we had'], correct: 0, tenseName: 'Never before have…',
            explanation: 'Present Perfect з інверсією: have + we + had.', visualHint: 'Never before + have + S + V3'
        },
        {
            id: 23, type: 'grammar', tricky: true, category: 'So + adj',
            context: 'Розповідаєш про нічний реліз.',
            sentence: 'So tired ___ that she fell asleep at her desk.',
            translation: 'Вона так втомилася, що заснула за столом.',
            options: ['was she', 'she was', 'did she', 'she did'], correct: 0, tenseName: 'So + adj + was S',
            explanation: 'So + прикметник на початку → was she.', visualHint: 'So tired was she'
        },
        {
            id: 24, type: 'grammar', tricky: false, category: 'Not only … but also',
            context: 'Описуєш переваги автотестів у презентації.',
            sentence: 'Not only do automated tests save time, but they ___ reduce bugs.',
            translation: 'Автотести не лише заощаджують час, а й зменшують кількість багів.',
            options: ['also', 'too', 'either', 'neither'], correct: 0, tenseName: 'but … also',
            explanation: 'Друга частина: but + S + also + V.', visualHint: 'Not only…, but … also'
        },
        {
            id: 25, type: 'negative', tricky: false, category: 'Seldom + does',
            context: 'Розповідаєш про колегу, який майже завжди працює з дому.',
            sentence: 'Seldom ___ to the office on Fridays.',
            translation: 'Він рідко приходить в офіс по п\'ятницях.',
            options: ['does he come', 'he comes', 'comes he', 'he does come'], correct: 0, tenseName: 'Seldom + do / does / did',
            explanation: 'Seldom = rarely. Present Simple без допоміжного → does + he + come (без -s: його вже взяло does).', visualHint: 'Seldom + does + S + V'
        },
        {
            id: 26, type: 'negative', tricky: true, category: 'Scarcely … when',
            context: 'Згадуєш невдалий реліз: проблеми почалися одразу.',
            sentence: 'Scarcely ___ the release when the first bug report arrived.',
            translation: 'Ледве ми завершили реліз, як прийшов перший баг-репорт.',
            options: ['had we finished', 'we had finished', 'did we finish', 'have we finished'], correct: 0, tenseName: 'Scarcely had … when',
            explanation: 'Scarcely = hardly: перша дія в Past Perfect з інверсією (had we finished), друга — when + Past Simple.', visualHint: 'Scarcely had S V3 … when'
        },
        {
            id: 27, type: 'negative', tricky: true, category: 'Scarcely → when',
            context: 'Розповідаєш, як тебе висмикнули з обідньої перерви.',
            sentence: 'Scarcely had I sat down for lunch ___ my phone rang.',
            translation: 'Ледве я сів обідати, як задзвонив телефон.',
            options: ['when', 'than', 'then', 'that'], correct: 0, tenseName: 'scarcely / hardly → when',
            explanation: 'Scarcely і hardly — у парі з WHEN. Than — тільки після no sooner.', visualHint: 'scarcely → when, no sooner → than'
        },
        {
            id: 28, type: 'negative', tricky: true, category: 'Seldom у середині',
            context: 'Звичайна розмова про графік роботи.',
            sentence: 'We ___ work on weekends — only before big releases.',
            translation: 'Ми рідко працюємо на вихідних — тільки перед великими релізами.',
            options: ['seldom', 'do seldom', 'seldom are', 'seldom does'], correct: 0, tenseName: 'S + seldom + V',
            explanation: 'Інверсія лише тоді, коли seldom стоїть НА ПОЧАТКУ речення. У середині — звичайний порядок: We seldom work.', visualHint: 'початок → інверсія, середина → ні'
        }
    ];

    // -------------------------------------------------------------
    // 4. WRITE IT YOURSELF: build the inverted part
    // -------------------------------------------------------------
    const WRITE_TASKS = [
        {
            id: 'w1', category: 'Never have I', context: 'Захоплюєшся новою CI-системою.',
            sentence: 'Never ___ such a fast pipeline!', verb: 'I / see, Present Perfect',
            translation: 'Ніколи я не бачив такого швидкого пайплайна!',
            answers: ['have I seen'], hint: 'have + I + V3.',
            explanation: 'Never → have I seen.'
        },
        {
            id: 'w2', category: 'Not only', context: 'Скаржишся на день.',
            sentence: 'Not only ___ late, but he also forgot his badge.', verb: 'he / be, Past',
            translation: 'Він не лише запізнився, а й забув перепустку.',
            answers: ['was he'], hint: 'Be в минулому + he.',
            explanation: 'Not only → was he.'
        },
        {
            id: 'w3', category: 'Rarely does', context: 'Хвалиш колегу в рекомендації.',
            sentence: 'Rarely ___ mistakes in her test cases.', verb: 'she / make, Present',
            translation: 'Вона рідко припускається помилок у тест-кейсах.',
            answers: ['does she make'], hint: 'Немає допоміжного → does.',
            explanation: 'Rarely → does she make.'
        },
        {
            id: 'w4', category: 'Had I known', context: 'Шкодуєш про пропущену зустріч.',
            sentence: '___ about the meeting, I would have joined.', verb: 'I / know',
            translation: 'Якби я знав про зустріч, я б приєднався.',
            answers: ['had I known'], hint: 'If I had known без if.',
            explanation: 'Had I known.'
        },
        {
            id: 'w5', category: 'Should you', context: 'Закінчуєш лист новому клієнту.',
            sentence: '___ any problems, please call me.', verb: 'you / have',
            translation: 'Якщо раптом виникнуть проблеми, телефонуйте.',
            answers: ['should you have'], hint: 'Ввічливе «якщо раптом».',
            explanation: 'Should you have…'
        },
        {
            id: 'w6', category: 'Were I', context: 'Даєш другу пораду щодо зарплати.',
            sentence: '___ you, I would ask for a raise.', verb: 'I / be',
            translation: 'На твоєму місці я б попросив підвищення.',
            answers: ['were I'], hint: 'If I were без if.',
            explanation: 'Were I you…'
        },
        {
            id: 'w7', category: 'Little did I know', context: 'Пишеш пост про свій шлях в IT.',
            sentence: 'Little ___ that this job would change my life.', verb: 'I / know',
            translation: 'Я й гадки не мав, що ця робота змінить моє життя.',
            answers: ['did I know'], hint: 'Стала фраза.',
            explanation: 'Little did I know.'
        },
        {
            id: 'w8', category: 'Only when', context: 'Пост-мортем після інциденту.',
            sentence: 'Only when the client complained ___ the issue.', verb: 'we / notice, Past',
            translation: 'Лише коли клієнт поскаржився, ми помітили проблему.',
            answers: ['did we notice'], hint: 'Інверсія в головній частині.',
            explanation: 'Only when … did we notice.'
        },
        {
            id: 'w9', category: 'No sooner', context: 'Розповідаєш про невдалий вечір.',
            sentence: 'No sooner ___ home than it started to rain.', verb: 'I / get, Past Perfect',
            translation: 'Тільки-но я прийшов додому, як почався дощ.',
            answers: ['had I got', 'had I gotten'], hint: 'had + I + V3.',
            explanation: 'No sooner had I got … than.'
        },
        {
            id: 'w10', category: 'Hardly … when', context: 'Розповідаєш про пожежну тривогу в офісі.',
            sentence: 'Hardly ___ the meeting when the fire alarm went off.', verb: 'we / start, Past Perfect',
            translation: 'Ледве ми почали зустріч, як спрацювала пожежна тривога.',
            answers: ['had we started'], hint: 'had + we + V3.',
            explanation: 'Hardly had we started … when.'
        },
        {
            id: 'w11', category: 'Under no circumstances', context: 'Інструкція на продакшн-сервері.',
            sentence: 'Under no circumstances ___ this button.', verb: 'you / should / press',
            translation: 'За жодних обставин не натискайте цю кнопку.',
            answers: ['should you press'], hint: 'Без not — заперечення вже є.',
            explanation: 'Under no circumstances should you press…'
        },
        {
            id: 'w12', category: 'So am I', context: 'Колега скаржиться на втому.',
            sentence: '“I\'m so tired.” — “So ___.”', verb: 'I',
            translation: '«Я так втомився». — «Я теж».',
            answers: ['am I'], hint: 'Дзеркало: I\'m → am.',
            explanation: 'So am I.'
        },
        {
            id: 'w13', category: 'Neither do I', context: 'Колега не любить довгих мітингів.',
            sentence: '“I don\'t like long meetings.” — “Neither ___.”', verb: 'I',
            translation: '«Не люблю довгі мітинги». — «Я теж ні».',
            answers: ['do I'], hint: 'Дзеркало: don\'t → do (без not).',
            explanation: 'Neither do I.'
        },
        {
            id: 'w14', category: 'So did we', context: 'Інша команда хвалиться, що закрила спринт раніше.',
            sentence: '“We finished the sprint early.” — “So ___!”', verb: 'we',
            translation: '«Ми закрили спринт раніше». — «Ми теж!»',
            answers: ['did we'], hint: 'Past Simple → did.',
            explanation: 'So did we.'
        },
        {
            id: 'w15', category: 'Not until', context: 'Колега пропустив важливий лист.',
            sentence: 'Not until the next morning ___ the email.', verb: 'he / read, Past',
            translation: 'Він прочитав лист лише наступного ранку.',
            answers: ['did he read'], hint: 'did + he + базова форма.',
            explanation: 'Not until … did he read.'
        },
        {
            id: 'w16', category: 'Only then', context: 'Розповідаєш, як прийшов у тестування.',
            sentence: 'Only then ___ how important testing is.', verb: 'I / understand, Past',
            translation: 'Лише тоді я зрозумів, наскільки важливе тестування.',
            answers: ['did I understand'], hint: 'did + I + базова форма.',
            explanation: 'Only then did I understand.'
        },
        {
            id: 'w17', category: 'Seldom does', context: 'Описуєш спокійний продукт у звіті.',
            sentence: 'Seldom ___ after a release.', verb: 'the app / crash, Present',
            translation: 'Застосунок рідко падає після релізу.',
            answers: ['does the app crash'], hint: 'Немає допоміжного → does; дієслово без -s.',
            explanation: 'Seldom на початку → does the app crash.'
        },
        {
            id: 'w18', category: 'Scarcely had … when', context: 'Розповідаєш про перший робочий день.',
            sentence: 'Scarcely ___ my laptop when the first meeting started.', verb: 'I / open, Past Perfect',
            translation: 'Ледве я відкрив ноутбук, як почалася перша зустріч.',
            answers: ['had I opened'], hint: 'Had + I + V3; у парі — when.',
            explanation: 'Scarcely → had I opened … when.'
        }
    ];

    EP.registerTopic({
        id: 'inversion',
        title: 'Inversion',
        brand: { main: 'Inversion', accent: 'Never have I…' },
        subtitle: 'Порядок слів питання — для наголосу й ділових листів',
        footerTip: 'Порада: тригер на початку (<b>Never, Only when, Not until, Had</b>) → далі як у питанні. Немає допоміжного — додай <b>do / does / did</b>.',
        modules: ['overview', 'versus', 'trainer', 'write'],

        overview: {
            tabLabel: '🧭 Карта',
            intro: {
                label: '💡 Інверсія = порядок слів питання в ствердженні',
                visual: NEVER,
                html: [
                    'Коли речення починається із заперечного чи обмежувального слова (<i>never, rarely, only when, not until</i>) або з умовного <i>had / should / were</i> замість <i>if</i>, допоміжне дієслово стає <b>перед</b> підметом.',
                    schemeHtml,
                    startHtml,
                    orderHtml,
                    'Так звучать промови, звіти, ділові листи й емоційні історії. А в розмові ти щодня кажеш <i>So do I</i> й <i>Neither am I</i> — це теж інверсія.'
                ]
            },
            columns: [
                { id: 'negative', label: 'NEVER · NOT ONLY · NO SOONER', hint: 'Заперечні слова на початку', tone: 'emerald' },
                { id: 'only', label: 'ONLY · NOT UNTIL · LITTLE', hint: 'Інверсія в головній частині', tone: 'violet' },
                { id: 'conditional', label: 'HAD · SHOULD · WERE', hint: 'Умовні речення без if', tone: 'sky' },
                { id: 'short', label: 'SO DO I · HERE COMES', hint: 'Розмовна інверсія', tone: 'amber' }
            ],
            items: ITEMS
        },

        versus: {
            tabLabel: '⚔️ Битва',
            title: '⚔️ Битва порядку слів: звичайно чи з інверсією?',
            description: 'Обери пару і подивись, як змінюється тон і граматика.',
            pairs: VERSUS_PAIRS
        },

        trainer: {
            tabLabel: '🎯 Тренажер',
            filters: [
                { id: 'easy', label: '🌱 Для початку', match: { tricky: false } },
                { id: 'negative', label: 'Never, Only, Not until…', match: { type: 'negative' } },
                { id: 'conditional', label: 'Had / Should / Were', match: { type: 'conditional' } },
                { id: 'short', label: 'So do I / Neither am I', match: { type: 'short' } },
                { id: 'grammar', label: 'Here comes, So tired was…', match: { type: 'grammar' } },
                { id: 'tricky', label: '🔥 Складні випадки', match: { tricky: true } }
            ],
            questions: QUESTIONS_DB
        },

        write: {
            tabLabel: '✍️ Написати',
            intro: {
                label: '✍️ Збери інверсію сам',
                html: [
                    'У дужках — підмет, дієслово й час. Впиши частину з інверсією: допоміжне + підмет (+ дієслово).',
                    'Наприклад: Never ___ <i>(I / see, Present Perfect)</i> → <b>have I seen</b>.'
                ]
            },
            tasks: WRITE_TASKS
        }
    });
})();
