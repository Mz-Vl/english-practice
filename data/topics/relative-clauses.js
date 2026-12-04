/**
 * Topic: Relative Clauses (who, which, that, whose, where, when, what).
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

    const f = text => `<span class="${HL}">${text}</span>`;
    const L = text => `<mark class="${MARK_LEFT}">${text}</mark>`;
    const R = text => `<mark class="${MARK_RIGHT}">${text}</mark>`;

    // "Which word?" cheat sheet shown in the overview intro.
    const STEP = 'flex-1 min-w-[9rem] p-2.5 rounded-xl text-xs';
    const rulesHtml = `
        <div class="mt-3 flex flex-wrap gap-1.5" data-testid="rc-rules">
            <div class="${STEP} bg-emerald-100 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-100"><b>людина → who</b><br>the tester who found it</div>
            <div class="${STEP} bg-violet-100 text-violet-900 dark:bg-violet-900/50 dark:text-violet-100"><b>річ → which</b><br>the bug which crashed the app</div>
            <div class="${STEP} bg-sky-100 text-sky-900 dark:bg-sky-900/50 dark:text-sky-100"><b>that — і те, і те</b><br>але тільки без ком</div>
            <div class="${STEP} bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-100"><b>whose · where · when</b><br>чий · де · коли</div>
        </div>
        <p class="mt-2 text-xs text-slate-500 dark:text-slate-400">Головне питання: без цієї частини зрозуміло, про кого мова? Ні → без ком. Так → коми, і жодного that.</p>`;

    // Memory pictures (rendered by assets/js/core/visuals.js).
    const tl = (title, marks, caption) => ({ type: 'timeline', title, marks, caption });
    const tr = (title, fromLabel, from, toLabel, to, caption) => ({ type: 'transform', title, fromLabel, from, toLabel, to, caption });
    /** A word of a transform: same `k` in both sentences = the same word moving. */
    const T = (t, k, hl) => ({ t, k: k || t, hl: !!hl });
    const at = (scale, active, caption) => Object.assign({}, scale, { active }, caption ? { caption } : {});

    const MERGE = tr('Два речення → одне', 'Два речення', [T('The bug', 'bug'), T('crashed the app.', 'crash'), T('I'), T('found'), T('the bug.', 'bug2')],
        'Одне речення', [T('The bug', 'bug'), T('that', 'that', true), T('I'), T('found'), T('crashed the app.', 'crash')],
        'Повторене слово зникає, замість нього — that / which / who.');
    const WHO_WHICH = {
        type: 'scale', title: 'Про кого чи про що?', from: 'Людина', to: 'Річ', gradient: 'politeness',
        stops: [{ label: 'who', note: 'людина' }, { label: 'that', note: 'будь-що, без ком' }, { label: 'which', note: 'річ, ідея' }]
    };
    const OMIT = tr('that можна прибрати', 'Повністю', [T('The course'), T('that', 'that', true), T('I took'), T('was great.')],
        'Розмовно', [T('The course'), T('I took', 'I took', true), T('was great.')],
        'Після that стоїть свій підмет (I) → that можна викинути.');

    // -------------------------------------------------------------
    // 1. OVERVIEW
    // -------------------------------------------------------------
    const ITEMS = [
        // ---------- who / which / that / whose ----------
        {
            id: 'who_people', column: 'pronoun',
            visual: at(WHO_WHICH, ['who']),
            name: 'who — про людей', short: 'the developer who…',
            flow: [{ label: 'Про кого', value: 'людина' }, { label: 'Слово', value: 'who' }],
            formula: [
                { label: 'Форма', value: 'людина + who + дієслово' },
                { label: 'Приклад', value: 'The developer who wrote this code has left.' }
            ],
            essence: 'Who з\'єднує речення, коли йдеться про людину (або команду людей).',
            nuance: '«The man which…» — помилка. Whom — формальна форма для об\'єкта; у розмові кажуть who або взагалі пропускають: «the person I called».',
            markers: ['the person who', 'anyone who', 'people who'],
            scenarioTag: 'Команда',
            exampleEn: `The developer ${f('who')} wrote this module is on vacation.`,
            exampleUa: 'Розробник, який написав цей модуль, у відпустці.',
            exampleWhy: 'Людина → who.'
        },
        {
            id: 'which_things', column: 'pronoun',
            visual: at(WHO_WHICH, ['which']),
            name: 'which — про речі', short: 'the bug which…',
            flow: [{ label: 'Про що', value: 'річ, тварина, ідея' }, { label: 'Слово', value: 'which' }],
            formula: [
                { label: 'Форма', value: 'річ + which + дієслово' },
                { label: 'Приклад', value: 'The test which failed yesterday is green now.' }
            ],
            essence: 'Which — для речей, тварин, подій і ідей.',
            nuance: 'Українське «який» підходить і для людей, і для речей, тому легко сплутати. Англійською людина — who, річ — which.',
            markers: ['the thing which', 'the app which', 'the test which'],
            scenarioTag: 'Баг-репорт',
            exampleEn: `This is the bug ${f('which')} crashed production last night.`,
            exampleUa: 'Це той баг, який поклав прод минулої ночі.',
            exampleWhy: 'Річ → which.'
        },
        {
            id: 'that_both', column: 'pronoun',
            visual: at(WHO_WHICH, ['that'], 'Але після коми that не буває — тільки who / which.'),
            name: 'that — універсальне', short: 'the bug that… · the guy that…',
            flow: [{ label: 'Про кого / що', value: 'будь-що' }, { label: 'Умова', value: 'без ком' }],
            formula: [
                { label: 'Форма', value: 'the bug that… = the bug which… · the guy that… = the guy who…' },
                { label: 'Обов\'язково that', value: 'після all, everything, nothing, the only, the first, the best' }
            ],
            essence: 'That заміняє і who, і which — у живій мові це найчастіший варіант.',
            nuance: 'Після everything / the only / the best природніше саме that: «Everything that you need», «the best tool that I\'ve used».',
            markers: ['everything that', 'the only … that', 'the best … that'],
            scenarioTag: 'Розмова',
            exampleEn: `That's the only test ${f('that')} still fails.`,
            exampleUa: 'Це єдиний тест, який досі падає.',
            exampleWhy: 'the only + … → that.'
        },
        {
            id: 'whose_possession', column: 'pronoun',
            name: 'whose — чий', short: 'the user whose account…',
            flow: [{ label: 'Зміст', value: 'чий, чия, чиє' }, { label: 'Слово', value: 'whose + іменник' }],
            formula: [
                { label: 'Форма', value: 'людина / річ + whose + іменник' },
                { label: 'Приклад', value: 'The user whose account was blocked called support.' }
            ],
            essence: 'Whose показує належність: «чий», «у якого».',
            nuance: 'Не плутай з who\'s (= who is / who has) — звучать однаково. Whose можна вживати й про речі: «a company whose product I use».',
            markers: ['whose', 'whose name', 'whose account'],
            scenarioTag: 'Підтримка',
            exampleEn: `We contacted every user ${f('whose')} payment failed.`,
            exampleUa: 'Ми зв\'язалися з кожним користувачем, у якого не пройшла оплата.',
            exampleWhy: 'Належність («у якого оплата») → whose.'
        },

        // ---------- defining vs non-defining ----------
        {
            id: 'defining', column: 'commas',
            name: 'Без ком: яка саме?', short: 'the laptop that I bought',
            flow: [{ label: 'Роль', value: 'уточнює, хто / що саме' }, { label: 'Коми', value: 'немає' }],
            formula: [
                { label: 'Форма', value: 'The laptop that I bought last year is already slow.' },
                { label: 'Тест', value: 'Без цієї частини незрозуміло, який саме ноутбук.' }
            ],
            essence: 'Частина без ком потрібна, щоб зрозуміти, про кого чи що йдеться.',
            nuance: 'Тут можна who, which або that. Коми в такому реченні змінять зміст.',
            markers: ['the one that', 'the person who', 'the … which'],
            scenarioTag: 'Покупки',
            exampleEn: `The tickets ${f('that')} we booked last week are non-refundable.`,
            exampleUa: 'Квитки, які ми забронювали минулого тижня, не повертаються.',
            exampleWhy: 'Уточнює, які саме квитки → без ком.'
        },
        {
            id: 'non_defining', column: 'commas',
            name: 'З комами: додаткова інформація', short: 'Kyiv, which is…',
            flow: [{ label: 'Роль', value: 'просто додає деталь' }, { label: 'Коми', value: 'є, без that' }],
            formula: [
                { label: 'Форма', value: 'My manager, who is from Lviv, speaks great English.' },
                { label: 'Тест', value: 'Без цієї частини все одно зрозуміло, про кого мова.' }
            ],
            essence: 'Частина в комах — бонусна деталь. Її можна викинути, і зміст не зламається.',
            nuance: 'Після коми — тільки who або which, ніколи that. Займенник тут не пропускають. Типово для власних назв: «Playwright, which is free, …».',
            markers: [', who', ', which', 'власні назви'],
            scenarioTag: 'Презентація',
            exampleEn: `Playwright, ${f('which')} is free and open source, supports three browsers.`,
            exampleUa: 'Playwright, який безкоштовний і з відкритим кодом, підтримує три браузери.',
            exampleWhy: 'Власна назва + додаткова деталь → коми й which.'
        },
        {
            id: 'omit_pronoun', column: 'commas',
            visual: OMIT,
            name: 'Займенник можна пропустити', short: 'the bug (that) I found',
            flow: [{ label: 'Коли', value: 'після нього є свій підмет' }, { label: 'Тобто', value: 'the bug I found' }],
            formula: [
                { label: 'Можна пропустити', value: 'the bug (that) I found · the person (who) I called' },
                { label: 'Не можна', value: 'the bug that crashed the app — that тут підмет' }
            ],
            essence: 'Якщо після who / which / that одразу стоїть інший підмет (I, we, she…), займенник можна прибрати.',
            nuance: 'У розмові так кажуть найчастіше: «The movie I watched», «the guy I told you about». Але тільки в реченнях без ком.',
            markers: ['the … I', 'the … you', 'the … we'],
            scenarioTag: 'Small talk',
            exampleEn: `The course ${f('I took')} last month really helped me.`,
            exampleUa: 'Курс, який я пройшов минулого місяця, мені дуже допоміг.',
            exampleWhy: 'Після course іде підмет I → that можна пропустити.'
        },
        {
            id: 'which_sentence', column: 'commas',
            name: ', which — про все речення', short: '…, which was great',
            flow: [{ label: 'Про що', value: 'вся попередня подія' }, { label: 'Зміст', value: 'і це…, що…' }],
            formula: [
                { label: 'Форма', value: 'The release was delayed, which annoyed the client.' },
                { label: 'Не', value: '…, what annoyed the client ✗ · …, that annoyed ✗' }
            ],
            essence: 'Which після коми може стосуватися всієї попередньої думки: «що», «і це».',
            nuance: 'Українське «що дуже засмутило» тягне сказати what. Правильно — тільки «, which».',
            markers: [', which was', ', which means', ', which is why'],
            scenarioTag: 'Ретро',
            exampleEn: `All tests passed on the first run, ${f('which')} never happens.`,
            exampleUa: 'Усі тести пройшли з першого запуску, чого ніколи не буває.',
            exampleWhy: 'Коментар до всієї ситуації → , which.'
        },

        // ---------- where / when / what ----------
        {
            id: 'where_place', column: 'place',
            name: 'where — де', short: 'the office where I work',
            flow: [{ label: 'Про що', value: 'місце' }, { label: 'Слово', value: 'where = in / at which' }],
            formula: [
                { label: 'Форма', value: 'the city where I grew up · the page where the error appears' },
                { label: 'Порівняй', value: 'the city which I visited — тут which (visited what?)' }
            ],
            essence: 'Where — коли в частині, що приєднується, мова про місце, де щось відбувається.',
            nuance: 'Тест: якщо після слова немає прийменника і дієслову потрібен об\'єкт (visit, love, see), це which / that, а не where.',
            markers: ['the place where', 'the page where', 'the city where'],
            scenarioTag: 'Баг-репорт',
            exampleEn: `This is the page ${f('where')} the error appears.`,
            exampleUa: 'Це сторінка, на якій з\'являється помилка.',
            exampleWhy: 'Місце, де відбувається дія → where.'
        },
        {
            id: 'when_time', column: 'place',
            name: 'when · why — коли, чому', short: 'the day when… · the reason why…',
            flow: [{ label: 'when', value: 'час' }, { label: 'why', value: 'після the reason' }],
            formula: [
                { label: 'when', value: 'I remember the day when I got my first job offer.' },
                { label: 'why', value: "That's the reason why I left. = That's why I left." }
            ],
            essence: 'When — після слів про час (day, year, moment). Why — після the reason.',
            nuance: '«The reason because…» — помилка. Кажи «the reason why…» або просто «That\'s why…».',
            markers: ['the day when', 'the moment when', 'the reason why'],
            scenarioTag: 'Співбесіда',
            exampleEn: `That's the main reason ${f('why')} I want to switch to automation.`,
            exampleUa: 'Це головна причина, чому я хочу перейти в автоматизацію.',
            exampleWhy: 'the reason + why.'
        },
        {
            id: 'what_thing', column: 'place',
            name: 'what = the thing that', short: 'What I need is…',
            flow: [{ label: 'Зміст', value: 'те, що' }, { label: 'Без слова перед', value: 'what' }],
            formula: [
                { label: 'Форма', value: 'What I need is more time. · I don\'t understand what he means.' },
                { label: 'Не', value: 'Everything what… ✗ → everything that…' }
            ],
            essence: 'What = «те, що». Перед ним немає іменника: what сам його містить.',
            nuance: 'Якщо перед словом вже є іменник чи everything / all — тільки that або which. «The thing what» — помилка.',
            markers: ['what I need', 'what you mean', 'what happened'],
            scenarioTag: 'Фідбек',
            exampleEn: `${f('What')} I like most about this team is the feedback culture.`,
            exampleUa: 'Що мені найбільше подобається в цій команді — культура фідбеку.',
            exampleWhy: '«Те, що» без іменника перед ним → what.'
        },

        // ---------- more patterns ----------
        {
            id: 'preposition_end', column: 'advanced',
            visual: tr('Прийменник їде в кінець', 'Формально', [T('the project', 'p'), T('on which', 'on'), T('I am working', 'w')], 'Розмовно', [T('the project', 'p'), T("I'm working", 'w'), T('on', 'on', true)]),
            name: 'Прийменник у кінці', short: 'the person I talked to',
            flow: [{ label: 'Розмовно', value: 'прийменник у кінці' }, { label: 'Формально', value: 'to whom / in which' }],
            formula: [
                { label: 'Розмовно', value: 'the person I talked to · the project I\'m working on' },
                { label: 'Формально', value: 'the person to whom I spoke · the project on which I am working' }
            ],
            essence: 'Прийменник у розмові зазвичай стоїть у кінці частини, а займенник пропускають.',
            nuance: '«To who» — помилка: після прийменника тільки whom або which. Але в живій мові простіше перенести прийменник у кінець.',
            markers: ['… to', '… on', '… about', 'to whom'],
            scenarioTag: 'Розмова',
            exampleEn: `The project I'm working ${f('on')} right now is a banking app.`,
            exampleUa: 'Проєкт, над яким я зараз працюю, — банківський застосунок.',
            exampleWhy: 'work on → прийменник лишається в кінці.'
        },
        {
            id: 'reduced', column: 'advanced',
            visual: tr('who were зникає', 'Повністю', [T('The users', 'u'), T('who were', 'ww'), T('affected', 'a'), T('get a refund.', 'r')], 'Коротко', [T('The users', 'u'), T('affected', 'a', true), T('get a refund.', 'r')]),
            name: 'Скорочення: -ing / V3', short: 'the guy sitting there',
            flow: [{ label: '-ing', value: 'who is / which is doing' }, { label: 'V3', value: 'which was done' }],
            formula: [
                { label: '-ing', value: 'The man standing at the door (= who is standing) is our CTO.' },
                { label: 'V3', value: 'Tests written by juniors (= which were written) need extra review.' }
            ],
            essence: 'Who / which + be часто зникають: лишається -ing (активна дія) або V3 (пасив).',
            nuance: 'Так речення звучать коротше й природніше в документації: «the file attached to this email», «the users affected by the bug».',
            markers: ['-ing', 'affected by', 'attached', 'called'],
            scenarioTag: 'Документація',
            exampleEn: `All users ${f('affected')} by the outage will get a refund.`,
            exampleUa: 'Усі користувачі, яких зачепив збій, отримають компенсацію.',
            exampleWhy: '= who were affected → лишається V3.'
        },
        {
            id: 'quantifier', column: 'advanced',
            name: 'some of which, most of whom', short: 'many of which…',
            flow: [{ label: 'Форма', value: 'кількість + of + which / whom' }, { label: 'Коми', value: 'є' }],
            formula: [
                { label: 'Речі', value: 'We found 20 bugs, most of which were minor.' },
                { label: 'Люди', value: 'I have five colleagues, two of whom speak French.' }
            ],
            essence: 'Коли говориш про частину групи: some / many / most / none / two + of which / of whom.',
            nuance: 'Тут обов\'язково whom (не who) і which (не them): «most of them» було б окремим реченням.',
            markers: ['some of which', 'most of whom', 'none of which', 'both of which'],
            scenarioTag: 'Звіт',
            exampleEn: `We ran 300 tests, ${f('most of which')} passed on the first try.`,
            exampleUa: 'Ми запустили 300 тестів, більшість із яких пройшли з першої спроби.',
            exampleWhy: 'Частина групи речей → most of which.'
        }
    ];

    // -------------------------------------------------------------
    // 2. VERSUS PAIRS
    // -------------------------------------------------------------
    const VERSUS_PAIRS = [
        {
            id: 'who_vs_which',
            visual: at(WHO_WHICH, ['who', 'which']),
            title: 'who vs which',
            subtitle: 'Людина чи річ?',
            leftName: 'who', leftTag: 'Людина',
            leftRule: 'Коли «який» стосується людини.',
            leftExample: `The tester ${L('who')} found the bug got a bonus.`,
            leftUa: 'Тестувальник, який знайшов баг, отримав бонус.',
            rightName: 'which', rightTag: 'Річ',
            rightRule: 'Коли «який» стосується речі чи події.',
            rightExample: `The bug ${R('which')} he found was critical.`,
            rightUa: 'Баг, який він знайшов, був критичним.',
            lifehack: 'Українське «який» не допоможе. Спитай себе: «хто?» → who, «що?» → which.'
        },
        {
            id: 'defining_vs_non_defining',
            title: 'без ком vs з комами',
            subtitle: 'Яка саме чи додаткова деталь?',
            leftName: 'без ком', leftTag: 'Яка саме',
            leftRule: 'Уточнює, про яку саме річ мова. Можна that.',
            leftExample: `My sister ${L('who lives in Canada')} is a doctor.`,
            leftUa: 'Моя сестра, яка живе в Канаді, — лікарка (а є й інші сестри).',
            rightName: 'з комами', rightTag: 'Додаткова деталь',
            rightRule: 'Просто додає інформацію. Тільки who / which.',
            rightExample: `My sister, ${R('who lives in Canada')}, is a doctor.`,
            rightUa: 'Моя сестра, яка, до речі, живе в Канаді, — лікарка (сестра одна).',
            lifehack: 'Коми = «до речі». Якщо можна вставити «до речі» — коми і жодного that.'
        },
        {
            id: 'where_vs_which',
            title: 'where vs which',
            subtitle: 'Місце дії чи об\'єкт?',
            leftName: 'where', leftTag: 'Там, де',
            leftRule: 'Щось відбувається в цьому місці.',
            leftExample: `This is the city ${L('where')} I grew up.`,
            leftUa: 'Це місто, де я виріс.',
            rightName: 'which / that', rightTag: 'Що саме',
            rightRule: 'Місце — це об\'єкт дієслова (visit, love, see).',
            rightExample: `This is the city ${R('which')} I visited last summer.`,
            rightUa: 'Це місто, яке я відвідав минулого літа.',
            lifehack: 'Visit what? → which. Grow up where? → where. Питання «де?» = where.'
        },
        {
            id: 'what_vs_that',
            title: 'what vs that',
            subtitle: '«Те, що» чи «який»?',
            leftName: 'what', leftTag: 'Те, що',
            leftRule: 'Перед ним немає іменника.',
            leftExample: `${L('What')} you need is a good night's sleep.`,
            leftUa: 'Що тобі треба — це добре виспатися.',
            rightName: 'that', rightTag: 'Після іменника',
            rightRule: 'Перед ним є іменник або everything / all.',
            rightExample: `Everything ${R('that')} you need is in this folder.`,
            rightUa: 'Усе, що тобі треба, — у цій папці.',
            lifehack: '«Everything what» — калька з «все, що». Після everything / all / the only — that.'
        },
        {
            id: 'subject_vs_object',
            visual: OMIT,
            title: 'the bug that… vs the bug I…',
            subtitle: 'Коли that можна викинути',
            leftName: 'that — підмет', leftTag: 'Не можна пропустити',
            leftRule: 'Одразу після that іде дієслово.',
            leftExample: `the bug ${L('that crashed')} the app`,
            leftUa: 'баг, який поклав застосунок',
            rightName: 'that — об\'єкт', rightTag: 'Можна пропустити',
            rightRule: 'Після that іде свій підмет (I, we, she).',
            rightExample: `the bug ${R('(that) I found')} yesterday`,
            rightUa: 'баг, який я знайшов учора',
            lifehack: 'Після that стоїть I / you / we / he → that можна сміливо прибрати.'
        },
        {
            id: 'whose_vs_whos',
            title: 'whose vs who\'s',
            subtitle: 'Звучать однаково, пишуться по-різному',
            leftName: 'whose', leftTag: 'Чий',
            leftRule: 'Належність. Далі — іменник.',
            leftExample: `the colleague ${L('whose')} laptop was stolen`,
            leftUa: 'колега, у якого вкрали ноутбук',
            rightName: "who's", rightTag: 'who is / who has',
            rightRule: 'Скорочення. Далі — дієслово або прикметник.',
            rightExample: `the colleague ${R("who's")} always late`,
            rightUa: 'колега, який завжди спізнюється',
            lifehack: 'Можеш розгорнути в «who is» — пиши who\'s. Ні — whose.'
        }
    ];

    // -------------------------------------------------------------
    // 3. TRAINER QUESTIONS (24 REAL-LIFE SITUATIONS)
    // -------------------------------------------------------------
    const QUESTIONS_DB = [
        // ---------- who / which / that / whose ----------
        {
            id: 1, type: 'pronoun', tricky: false, category: 'who: людина',
            context: 'Розповідаєш новачку, до кого йти з питаннями по CI.',
            sentence: 'Talk to Ihor — he\'s the person ___ set up our pipeline.',
            translation: 'Поговори з Ігорем — це людина, яка налаштувала наш пайплайн.',
            options: ['who', 'which', 'whose', 'what'], correct: 0, tenseName: 'who',
            explanation: 'Людина → who (або that).', visualHint: '👤 → who'
        },
        {
            id: 2, type: 'pronoun', tricky: false, category: 'which: річ',
            context: 'Пишеш баг-репорт про звіт, що не завантажується.',
            sentence: 'The report ___ was generated this morning is empty.',
            translation: 'Звіт, який згенерувався сьогодні вранці, порожній.',
            options: ['which', 'who', 'what', 'whose'], correct: 0, tenseName: 'which',
            explanation: 'Річ → which (або that).', visualHint: '📄 → which'
        },
        {
            id: 3, type: 'pronoun', tricky: true, category: 'whose: чий',
            context: 'Підтримка розбирає проблему з акаунтами.',
            sentence: 'We need a list of all users ___ accounts were locked.',
            translation: 'Нам потрібен список усіх користувачів, у яких заблокували акаунти.',
            options: ['whose', "who's", 'who', 'which'], correct: 0, tenseName: 'whose',
            explanation: 'Належність («у яких акаунти») → whose + іменник.', visualHint: 'чиї акаунти → whose'
        },
        {
            id: 4, type: 'pronoun', tricky: true, category: 'the only … that',
            context: 'На ретро обговорюєте флакі-тести.',
            sentence: 'This is the only test ___ still fails randomly.',
            translation: 'Це єдиний тест, який досі випадково падає.',
            options: ['that', 'what', 'who', 'whose'], correct: 0, tenseName: 'the only … that',
            explanation: 'Після the only / the best / everything — that.', visualHint: 'the only → that'
        },
        {
            id: 5, type: 'pronoun', tricky: false, category: 'who: люди',
            context: 'Пишеш оголошення про вакансію.',
            sentence: 'We\'re looking for people ___ enjoy breaking things.',
            translation: 'Ми шукаємо людей, яким подобається все ламати.',
            options: ['who', 'which', 'whose', 'where'], correct: 0, tenseName: 'who',
            explanation: 'Люди → who.', visualHint: '👥 → who'
        },
        {
            id: 6, type: 'pronoun', tricky: true, category: "whose vs who's",
            context: 'Розповідаєш другу про нового колегу.',
            sentence: 'He\'s the guy ___ always making jokes in stand-ups.',
            translation: 'Він той хлопець, який завжди жартує на стендапах.',
            options: ["who's", 'whose', 'which', 'what'], correct: 0, tenseName: "who's = who is",
            explanation: 'Можна розгорнути «who is always making» → who\'s.', visualHint: "who is → who's"
        },

        // ---------- commas / omitting ----------
        {
            id: 7, type: 'commas', tricky: true, category: ', which: без that',
            context: 'Розповідаєш на мітапі про інструменти.',
            sentence: 'We use Playwright, ___ supports Chrome, Firefox and Safari.',
            translation: 'Ми використовуємо Playwright, який підтримує Chrome, Firefox і Safari.',
            options: ['which', 'that', 'what', 'who'], correct: 0, tenseName: ', which',
            explanation: 'Після коми — тільки which / who, ніколи that.', visualHint: 'кома → which'
        },
        {
            id: 8, type: 'commas', tricky: false, category: ', who: власне ім\'я',
            context: 'Представляєш колегу клієнтові.',
            sentence: 'This is Maria, ___ leads our QA team.',
            translation: 'Це Марія, яка керує нашою QA-командою.',
            options: ['who', 'that', 'which', 'whom'], correct: 0, tenseName: ', who',
            explanation: 'Ім\'я + додаткова деталь → коми й who.', visualHint: 'Maria, who…'
        },
        {
            id: 9, type: 'commas', tricky: true, category: ', which = і це',
            context: 'Звітуєш менеджеру про реліз.',
            sentence: 'The release went out two days early, ___ made the client very happy.',
            translation: 'Реліз вийшов на два дні раніше, що дуже потішило клієнта.',
            options: ['which', 'what', 'that', 'who'], correct: 0, tenseName: ', which',
            explanation: 'Коментар до всієї ситуації → , which. «What» тут помилка.', visualHint: '…, which made…'
        },
        {
            id: 10, type: 'commas', tricky: true, category: 'Пропуск займенника',
            context: 'Друг питає, який серіал подивитися.',
            sentence: 'The series ___ last month was amazing — you should watch it.',
            translation: 'Серіал, який я дивився минулого місяця, був чудовий — подивись.',
            options: ['I watched', 'what I watched', 'I watched it', 'which I watched it'], correct: 0, tenseName: 'the series (that) I watched',
            explanation: 'Займенник-об\'єкт можна пропустити. Але it у кінці зайве: «which I watched it» — помилка.', visualHint: 'the series I watched'
        },
        {
            id: 11, type: 'commas', tricky: false, category: 'Без ком: яка саме',
            context: 'Шукаєш у шафі ноутбук для тестування.',
            sentence: 'Where\'s the laptop ___ we use for Safari testing?',
            translation: 'Де той ноутбук, який ми використовуємо для тестування в Safari?',
            options: ['that', 'what', 'who', 'whose'], correct: 0, tenseName: 'that',
            explanation: 'Уточнює, який саме ноутбук → без ком, that / which.', visualHint: 'який саме → that'
        },
        {
            id: 12, type: 'commas', tricky: true, category: 'Займенник — підмет',
            context: 'Пояснюєш команді, що сталося на проді.',
            sentence: 'We found the bug ___ the checkout page.',
            translation: 'Ми знайшли баг, який ламав сторінку оплати.',
            options: ['that was breaking', 'was breaking', 'what was breaking', 'it was breaking'], correct: 0, tenseName: 'that + дієслово',
            explanation: 'Після that одразу дієслово (that — підмет) → пропустити не можна.', visualHint: 'that + V → не пропускаємо'
        },

        // ---------- where / when / why / what ----------
        {
            id: 13, type: 'place', tricky: false, category: 'where: місце',
            context: 'Описуєш баг розробнику.',
            sentence: 'Go to the settings page, ___ you can change the language.',
            translation: 'Перейди на сторінку налаштувань, де можна змінити мову.',
            options: ['where', 'which', 'when', 'what'], correct: 0, tenseName: 'where',
            explanation: 'Місце, де відбувається дія → where.', visualHint: 'де? → where'
        },
        {
            id: 14, type: 'place', tricky: true, category: 'where vs which',
            context: 'Розповідаєш про відпустку.',
            sentence: 'Lisbon is the city ___ I enjoyed most this year.',
            translation: 'Лісабон — місто, яке мені найбільше сподобалося цього року.',
            options: ['which', 'where', 'what', 'when'], correct: 0, tenseName: 'which',
            explanation: 'Enjoyed що? → місто як об\'єкт → which / that, не where.', visualHint: 'enjoy what? → which'
        },
        {
            id: 15, type: 'place', tricky: false, category: 'when: час',
            context: 'Згадуєш перший робочий день.',
            sentence: 'I\'ll never forget the day ___ I found my first critical bug.',
            translation: 'Я ніколи не забуду день, коли знайшов свій перший критичний баг.',
            options: ['when', 'where', 'which', 'what'], correct: 0, tenseName: 'when',
            explanation: 'Після слів про час (day, year) → when.', visualHint: 'день → when'
        },
        {
            id: 16, type: 'place', tricky: true, category: 'the reason why',
            context: 'Співбесіда: чому міняєш роботу.',
            sentence: 'Growth is the main reason ___ I\'m looking for a new job.',
            translation: 'Розвиток — головна причина, чому я шукаю нову роботу.',
            options: ['why', 'because', 'what', 'which because'], correct: 0, tenseName: 'the reason why',
            explanation: 'The reason + why. «The reason because» — помилка.', visualHint: 'reason → why'
        },
        {
            id: 17, type: 'place', tricky: true, category: 'what = те, що',
            context: 'Колега не розуміє, що ти маєш на увазі.',
            sentence: 'Sorry, that\'s not ___ I meant.',
            translation: 'Вибач, я не це мав на увазі.',
            options: ['what', 'that', 'which', 'the thing what'], correct: 0, tenseName: 'what',
            explanation: 'Перед словом немає іменника, зміст «те, що» → what.', visualHint: 'те, що → what'
        },
        {
            id: 18, type: 'place', tricky: true, category: 'everything that',
            context: 'Передаєш справи колезі перед відпусткою.',
            sentence: 'Everything ___ you need is in the shared folder.',
            translation: 'Усе, що тобі треба, — у спільній папці.',
            options: ['that', 'what', 'who', 'where'], correct: 0, tenseName: 'everything that',
            explanation: '«Everything what» — калька. Після everything → that (або нічого).', visualHint: 'everything → that'
        },

        // ---------- more patterns ----------
        {
            id: 19, type: 'advanced', tricky: true, category: 'Прийменник у кінці',
            context: 'Розповідаєш на співбесіді про поточний проєкт.',
            sentence: 'The project I\'m currently working ___ is a mobile banking app.',
            translation: 'Проєкт, над яким я зараз працюю, — мобільний банкінг.',
            options: ['on', 'in which', 'where', 'at it'], correct: 0, tenseName: 'work on',
            explanation: 'work on → прийменник лишається в кінці частини.', visualHint: 'working on'
        },
        {
            id: 20, type: 'advanced', tricky: false, category: 'Скорочення: V3',
            context: 'Пишеш email команді після інциденту.',
            sentence: 'All users ___ by the outage will receive a discount.',
            translation: 'Усі користувачі, яких зачепив збій, отримають знижку.',
            options: ['affected', 'affecting', 'who affected', 'which affected'], correct: 0, tenseName: 'V3 (= who were affected)',
            explanation: 'Пасив: who were affected → affected.', visualHint: 'were affected → affected'
        },
        {
            id: 21, type: 'advanced', tricky: false, category: 'Скорочення: -ing',
            context: 'Показуєш колезі, хто на фото з корпоративу.',
            sentence: 'The woman ___ next to the CEO is our new designer.',
            translation: 'Жінка, яка стоїть поруч із CEO, — наша нова дизайнерка.',
            options: ['standing', 'stood', 'who standing', 'stands'], correct: 0, tenseName: '-ing (= who is standing)',
            explanation: 'who is standing → standing.', visualHint: 'who is standing → standing'
        },
        {
            id: 22, type: 'advanced', tricky: true, category: 'most of which',
            context: 'Підсумовуєш результати регресії.',
            sentence: 'We found 15 bugs, most of ___ were minor UI issues.',
            translation: 'Ми знайшли 15 багів, більшість із яких — дрібні проблеми в UI.',
            options: ['which', 'them', 'what', 'that'], correct: 0, tenseName: 'most of which',
            explanation: 'Частина групи в одному реченні → most of which. «Most of them» вимагає окремого речення.', visualHint: 'most of which'
        },
        {
            id: 23, type: 'advanced', tricky: true, category: 'two of whom',
            context: 'Розповідаєш про свою команду.',
            sentence: 'I work with six testers, two of ___ are from Poland.',
            translation: 'Я працюю з шістьма тестувальниками, двоє з яких — з Польщі.',
            options: ['whom', 'who', 'them', 'which'], correct: 0, tenseName: 'two of whom',
            explanation: 'Після of про людей — whom, не who.', visualHint: 'of + whom'
        },
        {
            id: 24, type: 'advanced', tricky: true, category: 'Прийменник + whom',
            context: 'Пишеш офіційний лист у HR.',
            sentence: 'Please let me know the person to ___ I should send my documents.',
            translation: 'Підкажіть, будь ласка, кому мені надіслати документи.',
            options: ['whom', 'who', 'which', 'that'], correct: 0, tenseName: 'to whom',
            explanation: 'Одразу після прийменника — тільки whom (люди) або which (речі).', visualHint: 'to + whom'
        }
    ];

    // -------------------------------------------------------------
    // 4. WRITE TASKS
    // -------------------------------------------------------------
    const WRITE_TASKS = [
        {
            id: 'w1', category: 'who', context: 'Дякуєш колезі на загальному мітингу.',
            sentence: 'Thanks to Olha, ___ found the bug before the release!', verb: 'людина, з комою',
            translation: 'Дякуємо Ользі, яка знайшла баг до релізу!',
            answers: ['who'], hint: 'Після коми про людину.',
            explanation: 'Людина + кома → who.'
        },
        {
            id: 'w2', category: 'which / that', context: 'Скаржишся на застосунок.',
            sentence: 'I deleted the app ___ kept sending me notifications.', verb: 'річ, без ком',
            translation: 'Я видалив застосунок, який постійно надсилав мені сповіщення.',
            answers: ['that', 'which'], hint: 'Річ, уточнює яка саме.',
            explanation: 'Річ без ком → that / which.'
        },
        {
            id: 'w3', category: 'whose', context: 'Розповідаєш про стартап.',
            sentence: 'I worked for a startup ___ product was used by millions.', verb: 'чий',
            translation: 'Я працював у стартапі, продуктом якого користувалися мільйони.',
            answers: ['whose'], hint: 'Належність + іменник.',
            explanation: 'Чий продукт → whose.'
        },
        {
            id: 'w4', category: ', which', context: 'Розповідаєш про свій день.',
            sentence: 'My flight was cancelled, ___ ruined all my plans.', verb: 'про всю ситуацію',
            translation: 'Мій рейс скасували, що зіпсувало всі мої плани.',
            answers: ['which'], hint: 'Коментар до всього речення.',
            explanation: ', which = «і це», «що».'
        },
        {
            id: 'w5', category: 'where', context: 'Розповідаєш про перший офіс.',
            sentence: 'I still remember the office ___ I had my first job.', verb: 'місце',
            translation: 'Я досі пам\'ятаю офіс, де в мене була перша робота.',
            answers: ['where'], hint: 'Місце, де щось відбувалося.',
            explanation: 'Місце дії → where.'
        },
        {
            id: 'w6', category: 'when', context: 'Розповідаєш, як почав вчити англійську.',
            sentence: '2020 was the year ___ I started learning English seriously.', verb: 'час',
            translation: '2020-й був роком, коли я почав серйозно вчити англійську.',
            answers: ['when'], hint: 'Після слова про час.',
            explanation: 'Рік → when.'
        },
        {
            id: 'w7', category: 'what', context: 'Відповідаєш на питання менеджера.',
            sentence: '___ I need right now is access to the staging server.', verb: 'те, що',
            translation: 'Що мені зараз потрібно — це доступ до staging-сервера.',
            answers: ['what'], hint: 'Без іменника перед словом.',
            explanation: '«Те, що» → what.'
        },
        {
            id: 'w8', category: 'everything that', context: 'Відповідаєш на онбордингу.',
            sentence: 'You\'ll find everything ___ you need in our wiki.', verb: 'після everything',
            translation: 'Усе, що тобі потрібно, знайдеш у нашій вікі.',
            answers: ['that'], hint: 'Після everything — не what.',
            explanation: 'everything + that.'
        },
        {
            id: 'w9', category: 'the reason why', context: 'Пояснюєш, чому запізнився.',
            sentence: 'Traffic was the reason ___ I was late.', verb: 'причина',
            translation: 'Затор — причина, чому я запізнився.',
            answers: ['why'], hint: 'Після the reason.',
            explanation: 'the reason + why.'
        },
        {
            id: 'w10', category: 'who / that', context: 'Пишеш пост про пошук ментора.',
            sentence: 'I\'m looking for someone ___ can teach me Playwright.', verb: 'людина, без ком',
            translation: 'Шукаю когось, хто може навчити мене Playwright.',
            answers: ['who', 'that'], hint: 'Людина, уточнює кого саме.',
            explanation: 'someone + who / that.'
        },
        {
            id: 'w11', category: "who's", context: 'Розповідаєш про колегу.',
            sentence: 'Sasha is the one ___ always ready to help.', verb: 'who is — скорочено',
            translation: 'Саша — той, хто завжди готовий допомогти.',
            answers: ["who's", 'who is'], hint: 'Скорочення who + is.',
            explanation: "who is → who's (не whose)."
        },
        {
            id: 'w12', category: 'Прийменник у кінці', context: 'Розповідаєш другу про співбесіду.',
            sentence: 'The company I applied ___ called me back today.', verb: 'apply …',
            translation: 'Компанія, у яку я подавався, сьогодні мені передзвонила.',
            answers: ['to'], hint: 'apply + який прийменник?',
            explanation: 'apply to a company → прийменник у кінці.'
        },
        {
            id: 'w13', category: 'Скорочення: -ing', context: 'Показуєш колезі клієнта на відеодзвінку.',
            sentence: 'The man ___ a blue shirt is the client.', verb: 'wear — who is wearing',
            translation: 'Чоловік у синій сорочці — клієнт.',
            answers: ['wearing'], hint: 'who is + -ing → лишається -ing.',
            explanation: 'who is wearing → wearing.'
        },
        {
            id: 'w14', category: 'Скорочення: V3', context: 'Пишеш email з вкладенням.',
            sentence: 'Please check the file ___ to this email.', verb: 'attach — which is attached',
            translation: 'Перегляньте, будь ласка, файл, доданий до цього листа.',
            answers: ['attached'], hint: 'which is + V3 → лишається V3.',
            explanation: 'which is attached → attached.'
        },
        {
            id: 'w15', category: 'some of which', context: 'Звітуєш про пул-реквести.',
            sentence: 'I reviewed ten PRs, some of ___ need more tests.', verb: 'частина речей',
            translation: 'Я переглянув десять PR, деякі з яких потребують більше тестів.',
            answers: ['which'], hint: 'some of + ? (про речі)',
            explanation: 'some of which.'
        },
        {
            id: 'w16', category: 'both of whom', context: 'Розповідаєш про сім\'ю.',
            sentence: 'I have two brothers, both of ___ work in IT.', verb: 'частина людей',
            translation: 'У мене двоє братів, і обидва працюють в IT.',
            answers: ['whom'], hint: 'of + ? (про людей)',
            explanation: 'both of whom.'
        }
    ];

    EP.registerTopic({
        id: 'relative-clauses',
        title: 'Relative Clauses',
        brand: { main: 'Relative Clauses', accent: 'who · which · that' },
        subtitle: 'Як з\'єднати два речення в одне: who, which, that, where',
        footerTip: 'Порада: людина — <b>who</b>, річ — <b>which</b>, <b>that</b> — і те, і те, але тільки без ком. Після коми — жодного that.',
        modules: ['overview', 'versus', 'trainer', 'write'],

        overview: {
            tabLabel: '🧭 Карта',
            intro: {
                label: '💡 Українське «який» — це п\'ять англійських слів',
                visual: MERGE,
                html: [
                    'Ми кажемо «людина, <b>яка</b>», «баг, <b>який</b>», «місто, <b>де</b>» — і не думаємо.',
                    'Англійською слово залежить від того, <b>про кого чи що</b> йдеться, і від того, <b>чи стоять коми</b>:',
                    rulesHtml
                ]
            },
            columns: [
                { id: 'pronoun', label: 'WHO · WHICH · THAT · WHOSE', hint: 'людина, річ, чий', tone: 'emerald' },
                { id: 'commas', label: 'КОМИ Й ПРОПУСК', hint: 'яка саме чи додаткова деталь', tone: 'violet' },
                { id: 'place', label: 'WHERE · WHEN · WHAT', hint: 'де, коли, чому, те що', tone: 'sky' },
                { id: 'advanced', label: 'ЩЕ МОДЕЛІ', hint: 'прийменник у кінці, -ing / V3, most of which', tone: 'amber' }
            ],
            items: ITEMS
        },

        versus: {
            tabLabel: '⚔️ Битва',
            title: '⚔️ Яке слово замість «який»?',
            description: 'Обери пару і подивись, як змінюється зміст чи граматика.',
            pairs: VERSUS_PAIRS
        },

        trainer: {
            tabLabel: '🎯 Тренажер',
            filters: [
                { id: 'pronoun', label: 'who, which, whose', match: { type: 'pronoun' } },
                { id: 'commas', label: 'Коми й пропуск', match: { type: 'commas' } },
                { id: 'place', label: 'where, when, what', match: { type: 'place' } },
                { id: 'advanced', label: 'Прийменники, most of which…', match: { type: 'advanced' } },
                { id: 'tricky', label: '🔥 Складні випадки', match: { tricky: true } }
            ],
            questions: QUESTIONS_DB
        },

        write: {
            tabLabel: '✍️ Написати',
            intro: {
                label: '✍️ Яке слово з\'єднує речення?',
                html: [
                    'У дужках — підказка: людина чи річ, чи є кома, місце чи час. Впиши потрібне слово.',
                    'Наприклад: <i>(людина, з комою)</i> → <b>who</b>.',
                    'Де підходять два варіанти (who / that), зараховується будь-який.'
                ]
            },
            tasks: WRITE_TASKS
        }
    });
})();
