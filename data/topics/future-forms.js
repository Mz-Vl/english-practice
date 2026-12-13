/**
 * Topic: Future Forms (will, be going to, present tenses for the future and more).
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


    // Memory pictures (rendered by assets/js/core/visuals.js).
    const tl = (title, marks, caption) => ({ type: 'timeline', title, marks, caption });
    const tr = (title, fromLabel, from, toLabel, to, caption) => ({ type: 'transform', title, fromLabel, from, toLabel, to, caption });
    /** A word of a transform: same `k` in both sentences = the same word moving. */
    const T = (t, k, hl) => ({ t, k: k || t, hl: !!hl });
    const at = (scale, active, caption) => Object.assign({}, scale, { active }, caption ? { caption } : {});

    const PLAN = {
        type: 'scale', title: 'Наскільки план визначений', from: 'Щойно спало на думку', to: 'Вже в розкладі', gradient: 'time',
        stops: [
            { label: 'will', note: 'вирішив зараз' }, { label: 'be going to', note: 'намір' },
            { label: 'Present Continuous', note: 'домовлено' }, { label: 'Present Simple', note: 'розклад' }
        ]
    };
    const PREDICT = {
        type: 'scale', title: 'На чому тримається прогноз', from: 'Сумнів', to: 'Бачу докази', gradient: 'certainty',
        stops: [{ label: 'might', note: 'може бути' }, { label: 'will', note: 'я так думаю' }, { label: 'be going to', note: 'видно ознаки' }]
    };
    const WHEN_PRESENT = tr('Після when — без will', 'Калька ✗', [T("I'll text you"), T('when'), T('I'), T('will', 'will', true), T('get home')],
        'Правильно ✓', [T("I'll text you"), T('when'), T('I'), T('get home', 'get home', true)],
        'Will живе тільки в головній частині речення.');
    const AT_VS_BY = tl('В процесі чи вже готово?', [
        { kind: 'span', from: 66, to: 86, tag: 'Future Continuous', label: "at 3 pm I'll be running tests", tone: 'violet' },
        { kind: 'arrow', from: 50, to: 72, tag: 'Future Perfect', label: "by 3 pm I'll have finished", tone: 'emerald' },
        { kind: 'point', at: 76, label: '3 pm', tone: 'rose' }
    ], 'at — у самому процесі; by — до цього моменту вже готово.');

    // -------------------------------------------------------------
    // 1. OVERVIEW
    // -------------------------------------------------------------
    const ITEMS = [
        {
            id: 'will_decision', column: 'will',
            visual: at(PLAN, ['will']),
            name: 'Рішення в моменті', short: 'will',
            flow: [{ label: 'Коли вирішив', value: 'просто зараз' }, { label: 'Форма', value: 'will + V' }],
            formula: [
                { label: 'Форма', value: "I'll (= I will) + V · I won't (= will not) + V" },
                { label: 'Приклад', value: "The phone is ringing. — I'll get it!" }
            ],
            essence: 'Вирішуєш щось у момент розмови, без попереднього плану.',
            nuance: 'Якщо ти вже вирішив раніше — це going to. «I\'ll have the soup» в ресторані — класичне рішення на місці.',
            markers: ["I'll…", 'OK, I will', 'then I\'ll'],
            scenarioTag: 'Офіс',
            exampleEn: `The build failed? OK, ${f("I'll check")} the logs.`,
            exampleUa: 'Збірка впала? Гаразд, я перевірю логи.',
            exampleWhy: 'Вирішив щойно → will.'
        },
        {
            id: 'will_prediction', column: 'will',
            visual: at(PREDICT, ['will']),
            name: 'Прогноз-думка', short: 'I think … will',
            flow: [{ label: 'На чому', value: 'думка, досвід' }, { label: 'Маркери', value: 'think, probably, sure' }],
            formula: [
                { label: 'Форма', value: 'I think / I\'m sure / probably + will' },
                { label: 'Заперечення', value: "I don't think it will… (не I think it won't)" }
            ],
            essence: 'Передбачення на основі власної думки, а не того, що бачиш зараз.',
            nuance: 'Природніше «I don\'t think he\'ll come», ніж «I think he won\'t come». Probably стоїть після will: «It will probably rain».',
            markers: ['I think', 'probably', "I'm sure", 'I expect'],
            scenarioTag: 'Демо',
            exampleEn: `I think the client ${f('will like')} the new design.`,
            exampleUa: 'Думаю, клієнтові сподобається новий дизайн.',
            exampleWhy: 'Особиста думка → will.'
        },
        {
            id: 'will_offer', column: 'will',
            name: 'Обіцянки, пропозиції, прохання', short: "I'll · Shall I? · Will you?",
            flow: [{ label: 'Обіцянка', value: "I'll…" }, { label: 'Пропозиція', value: 'Shall I…?' }],
            formula: [
                { label: 'Обіцянка', value: "I'll send it today, I promise. · I won't tell anyone." },
                { label: 'Питання', value: 'Shall I open the window? (пропоную) · Will you help me? (прошу)' }
            ],
            essence: 'Will — для обіцянок і прохань; Shall I / we — для пропозицій.',
            nuance: '«Shall I…?» = «Мені…?» (пропоную щось зробити). «Will you…?» = прошу тебе. «Shall we…?» = давай…?',
            markers: ['I promise', 'Shall I…?', 'Shall we…?', 'Will you…?'],
            scenarioTag: 'Колега',
            exampleEn: `This bag looks heavy. ${f('Shall I help')} you?`,
            exampleUa: 'Ця сумка виглядає важкою. Допомогти тобі?',
            exampleWhy: 'Пропоную допомогу → Shall I…?'
        },
        {
            id: 'wont_refusal', column: 'will',
            name: "won't = відмовляється", short: "The laptop won't start",
            flow: [{ label: 'Хто', value: 'людина чи техніка' }, { label: 'Зміст', value: 'не хоче / не працює' }],
            formula: [
                { label: 'Техніка', value: "The app won't load. · The door won't open." },
                { label: 'Людина', value: "He won't listen to me." }
            ],
            essence: "Won't описує впертість: щось «не хоче» працювати прямо зараз.",
            nuance: 'Дуже корисно в баг-репортах і на підтримці: «The page won\'t load after login».',
            markers: ["won't start", "won't load", "won't open"],
            scenarioTag: 'Баг-репорт',
            exampleEn: `The app ${f("won't load")} after the update.`,
            exampleUa: 'Застосунок не завантажується після оновлення.',
            exampleWhy: 'Не працює, «відмовляється» → won\'t.'
        },
        {
            id: 'going_plan', column: 'going',
            visual: at(PLAN, ['be going to']),
            name: 'План-намір', short: 'be going to',
            flow: [{ label: 'Коли вирішив', value: 'раніше' }, { label: 'Форма', value: 'am / is / are going to + V' }],
            formula: [
                { label: 'Форма', value: "I'm going to learn Python. · Are you going to apply?" },
                { label: 'Порівняй', value: 'will — вирішив зараз · going to — вже вирішив' }
            ],
            essence: 'Намір, який ти вже маєш, хоча деталі ще не домовлені.',
            nuance: 'У розмові звучить як «gonna»: «I\'m gonna fix it». Писати так у листах не варто.',
            markers: ["I'm going to", 'planning to', 'next year', 'this year'],
            scenarioTag: 'Цілі на рік',
            exampleEn: `This year I ${f("'m going to learn")} test automation.`,
            exampleUa: 'Цього року я збираюся вивчити автоматизацію тестування.',
            exampleWhy: 'Намір, вирішений заздалегідь → going to.'
        },
        {
            id: 'going_evidence', column: 'going',
            visual: at(PREDICT, ['be going to'], 'Хмари, червоний CI, 40 відкритих багів — є докази.'),
            name: 'Прогноз за ознаками', short: 'Look! It\'s going to…',
            flow: [{ label: 'На чому', value: 'бачу зараз' }, { label: 'Маркери', value: 'Look! Watch out!' }],
            formula: [
                { label: 'Форма', value: "Look at those clouds — it's going to rain." },
                { label: 'Порівняй', value: 'I think it will rain. (просто думка)' }
            ],
            essence: 'Передбачення на основі того, що вже видно: хмари, графіки, червоний CI.',
            nuance: '«The build is going to fail — there are 12 red tests already». Є докази — going to.',
            markers: ['Look!', 'Watch out!', 'by the look of it'],
            scenarioTag: 'Дедлайн',
            exampleEn: `We still have 40 open bugs — we ${f("'re going to miss")} the deadline.`,
            exampleUa: 'У нас ще 40 відкритих багів — ми не встигнемо до дедлайну.',
            exampleWhy: 'Є ознаки (40 багів) → going to.'
        },
        {
            id: 'was_going_to', column: 'going',
            visual: tl('Збирався, але…', [{ kind: 'arrow', from: 12, to: 34, tag: 'was going to', label: 'I was going to call you…', tone: 'violet' }, { kind: 'point', at: 36, tag: 'Past Simple', label: '…but I forgot ✗', tone: 'rose' }]),
            name: 'Збирався, але…', short: 'was going to',
            flow: [{ label: 'Що', value: 'план у минулому' }, { label: 'Результат', value: 'не відбувся' }],
            formula: [
                { label: 'Форма', value: 'was / were going to + V' },
                { label: 'Приклад', value: 'I was going to call you, but I forgot.' }
            ],
            essence: 'План, який був, але не здійснився.',
            nuance: 'Чудовий спосіб ввічливо пояснити, чому щось не зроблено: «I was going to reply, but the meeting ran late».',
            markers: ['was going to', 'but', 'were going to'],
            scenarioTag: 'Вибачення',
            exampleEn: `Sorry, I ${f('was going to reply')}, but the meeting ran late.`,
            exampleUa: 'Вибач, я збирався відповісти, але мітинг затягнувся.',
            exampleWhy: 'План, що не здійснився → was going to.'
        },
        {
            id: 'present_cont_future', column: 'present',
            visual: at(PLAN, ['Present Continuous']),
            name: 'Домовленості', short: 'Present Continuous',
            flow: [{ label: 'Що', value: 'вже домовився, є в календарі' }, { label: 'Маркер', value: 'час обов\'язковий' }],
            formula: [
                { label: 'Форма', value: "I'm meeting the client at 10 tomorrow." },
                { label: 'Питання', value: 'What are you doing this weekend?' }
            ],
            essence: 'Особисті плани з конкретним часом, про які вже домовились.',
            nuance: 'Найприродніший спосіб спитати про плани: «What are you doing tonight?» — не «What will you do».',
            markers: ['tonight', 'tomorrow at…', 'this weekend', 'on Friday'],
            scenarioTag: 'Календар',
            exampleEn: `I ${f("'m seeing")} the dentist at 4 tomorrow — I booked it last week.`,
            exampleUa: 'Завтра о четвертій я йду до стоматолога — записався минулого тижня.',
            exampleWhy: 'Домовлено й записано → Present Continuous.'
        },
        {
            id: 'present_simple_timetable', column: 'present',
            visual: at(PLAN, ['Present Simple']),
            name: 'Розклад', short: 'Present Simple',
            flow: [{ label: 'Що', value: 'потяги, рейси, події' }, { label: 'Хто вирішує', value: 'не ти — розклад' }],
            formula: [
                { label: 'Форма', value: 'The train leaves at 7:40. · The webinar starts at 6.' },
                { label: 'Питання', value: 'What time does the meeting start?' }
            ],
            essence: 'Майбутні події за офіційним розкладом.',
            nuance: 'Твої плани — Continuous, розклад — Simple: «I\'m flying to Kyiv on Monday. The flight leaves at 9».',
            markers: ['leaves', 'starts', 'opens', 'arrives', 'begins'],
            scenarioTag: 'Конференція',
            exampleEn: `The conference ${f('starts')} on 12 May.`,
            exampleUa: 'Конференція починається 12 травня.',
            exampleWhy: 'Офіційний розклад → Present Simple.'
        },
        {
            id: 'time_clauses', column: 'present',
            visual: WHEN_PRESENT,
            name: 'when / as soon as / until + Present', short: 'Без will після when',
            flow: [{ label: 'Після', value: 'when, after, before, as soon as, until, if' }, { label: 'Не', value: 'when I will ✗' }],
            formula: [
                { label: 'Форма', value: "I'll call you when I get home." },
                { label: 'Схожі', value: 'as soon as it\'s ready · until everyone arrives · if it rains' }
            ],
            essence: 'Після слів часу й умови майбутнє виражаємо теперішнім часом.',
            nuance: 'Найчастіша помилка українців: «when I will finish» ✗ → «when I finish». Will лишається тільки в головній частині.',
            markers: ['when', 'as soon as', 'after', 'before', 'until', 'if'],
            scenarioTag: 'Реліз',
            exampleEn: `We'll deploy ${f('as soon as the build is')} green.`,
            exampleUa: 'Задеплоїмо, щойно збірка стане зеленою.',
            exampleWhy: 'Після as soon as → Present (is), не will.'
        },
        {
            id: 'future_continuous', column: 'advanced',
            visual: tl('Буду в процесі', [{ kind: 'span', from: 66, to: 86, label: "I'll be running the demo", tone: 'violet' }, { kind: 'point', at: 74, label: 'at 10 am', tone: 'rose' }]),
            name: 'Буду в процесі', short: 'will be doing',
            flow: [{ label: 'Коли', value: 'у момент у майбутньому' }, { label: 'Форма', value: 'will be + V-ing' }],
            formula: [
                { label: 'Форма', value: 'This time tomorrow I\'ll be flying to Lisbon.' },
                { label: 'Ввічливо', value: 'Will you be using the room at 3?' }
            ],
            essence: 'Дія буде тривати в конкретний момент у майбутньому.',
            nuance: '«Will you be using…?» — дуже ввічливе питання про плани, без тиску.',
            markers: ['this time tomorrow', 'at 8 tonight', 'all day tomorrow'],
            scenarioTag: 'Відпустка',
            exampleEn: `Don't call at 8 — I ${f("'ll be having")} dinner.`,
            exampleUa: 'Не дзвони о восьмій — я вечерятиму.',
            exampleWhy: 'У процесі о восьмій → will be having.'
        },
        {
            id: 'future_perfect', column: 'advanced',
            visual: tl('Буде готово до…', [{ kind: 'arrow', from: 50, to: 72, label: "we'll have finished the migration", tone: 'emerald' }, { kind: 'point', at: 78, label: 'by Monday', tone: 'rose' }]),
            name: 'Буде зроблено до…', short: 'will have done',
            flow: [{ label: 'Маркер', value: 'by Friday, by then' }, { label: 'Форма', value: 'will have + V3' }],
            formula: [
                { label: 'Форма', value: 'By Friday we\'ll have finished the regression.' },
                { label: 'Досвід', value: 'By June I\'ll have worked here for 3 years.' }
            ],
            essence: 'Дія завершиться до певного моменту в майбутньому.',
            nuance: 'Маркер — by (до): by Friday, by the end of the sprint. Корисно для оцінок і статусів.',
            markers: ['by Friday', 'by the end of', 'by then'],
            scenarioTag: 'Планування спринту',
            exampleEn: `By Friday we ${f("'ll have fixed")} all the critical bugs.`,
            exampleUa: 'До п\'ятниці ми виправимо всі критичні баги.',
            exampleWhy: 'Завершено до моменту → will have fixed.'
        },
        {
            id: 'about_to', column: 'advanced',
            visual: tl('Ось-ось', [{ kind: 'arrow', from: 46, to: 56, label: "I'm about to leave", tone: 'amber' }], 'Майже «зараз»: ще мить — і станеться.'),
            name: 'Ось-ось', short: 'be about to',
            flow: [{ label: 'Коли', value: 'за хвилину' }, { label: 'Форма', value: 'am / is / are about to + V' }],
            formula: [
                { label: 'Форма', value: "I'm about to leave. · The meeting is about to start." },
                { label: 'Минуле', value: 'I was about to call you!' }
            ],
            essence: 'Щось станеться прямо зараз, за мить.',
            nuance: '«I was about to call you!» — коли тобі дзвонять саме тоді, як ти збирався.',
            markers: ['about to', 'just about to', 'any minute'],
            scenarioTag: 'Мітинг',
            exampleEn: `Hurry up! The demo ${f('is about to')} start.`,
            exampleUa: 'Швидше! Демо от-от почнеться.',
            exampleWhy: 'Ось-ось → is about to.'
        },
        {
            id: 'might', column: 'advanced',
            visual: at(PREDICT, ['might']),
            name: 'Може бути', short: 'might / may',
            flow: [{ label: 'Впевненість', value: '~50%' }, { label: 'Форма', value: 'might / may + V' }],
            formula: [
                { label: 'Форма', value: 'I might work from home tomorrow.' },
                { label: 'Заперечення', value: "We might not finish today." }
            ],
            essence: 'Майбутнє, у якому ти не впевнений.',
            nuance: 'Will — впевнено, might — «може бути». Детальніше про шкалу впевненості — у темі Modal Verbs.',
            markers: ['might', 'may', 'maybe', 'not sure'],
            scenarioTag: 'Чат',
            exampleEn: `I'm not sure yet, but I ${f('might work')} from home tomorrow.`,
            exampleUa: 'Ще не впевнений, але, може, завтра попрацюю з дому.',
            exampleWhy: 'Невпевненість → might.'
        }
    ];

    // -------------------------------------------------------------
    // 2. VERSUS
    // -------------------------------------------------------------
    const VERSUS_PAIRS = [
        {
            id: 'will_vs_going_to',
            visual: at(PLAN, ['will', 'be going to']),
            title: 'will vs be going to',
            subtitle: 'Вирішив щойно чи вже давно?',
            leftName: 'will', leftTag: 'Рішення зараз',
            leftRule: 'Вирішуєш у момент розмови.',
            leftExample: `“We're out of milk.” — “OK, ${L("I'll buy")} some.”`,
            leftUa: '«Молоко закінчилося». — «Гаразд, я куплю».',
            rightName: 'be going to', rightTag: 'Вже вирішено',
            rightRule: 'Намір був ще до розмови.',
            rightExample: `“Why the bag?” — “${R("I'm going to buy")} milk.”`,
            rightUa: '«Навіщо сумка?» — «Збираюся купити молока».',
            lifehack: 'Чи думав ти про це ДО розмови? Так → going to. Ні, вирішив щойно → will.'
        },
        {
            id: 'evidence_vs_opinion',
            visual: at(PREDICT, ['will', 'be going to']),
            title: "It's going to vs It will",
            subtitle: 'Прогноз: бачу чи думаю?',
            leftName: 'going to', leftTag: 'Є ознаки',
            leftRule: 'Бачиш докази просто зараз.',
            leftExample: `Look at the graph — the server ${L("is going to crash")}.`,
            leftUa: 'Глянь на графік — сервер зараз упаде.',
            rightName: 'will', rightTag: 'Думка, досвід',
            rightRule: 'Твоя оцінка без видимих доказів.',
            rightExample: `I think the server ${R('will handle')} the load.`,
            rightUa: 'Думаю, сервер витримає навантаження.',
            lifehack: 'Можеш показати пальцем на причину (хмари, графік, червоні тести)? → going to.'
        },
        {
            id: 'meeting_vs_going_to_meet',
            visual: at(PLAN, ['be going to', 'Present Continuous']),
            title: "I'm meeting vs I'm going to meet",
            subtitle: 'Домовлено чи тільки намір?',
            leftName: 'Present Continuous', leftTag: 'Домовлено з людьми',
            leftRule: 'Є час, місце, інші люди погодились.',
            leftExample: `${L("I'm meeting")} Olena at 6 at the café.`,
            leftUa: 'О шостій зустрічаюся з Оленою в кав\'ярні.',
            rightName: 'going to', rightTag: 'Намір',
            rightRule: 'Ти хочеш і плануєш, але ще не домовився.',
            rightExample: `${R("I'm going to call")} Olena and ask her out.`,
            rightUa: 'Збираюся подзвонити Олені й запросити її.',
            lifehack: 'Є запис у календарі → Continuous. Лише в голові → going to. Часто обидва варіанти правильні.'
        },
        {
            id: 'when_present_vs_will',
            visual: WHEN_PRESENT,
            title: 'when I get vs when I will get',
            subtitle: 'Після when / if — без will',
            leftName: 'when + Present', leftTag: '✓ Правильно',
            leftRule: 'У частині з when / as soon as / if — теперішній час.',
            leftExample: `I'll text you ${L('when I get')} home.`,
            leftUa: 'Напишу тобі, коли прийду додому.',
            rightName: 'Головна частина', rightTag: 'Тут will',
            rightRule: 'Will — тільки в іншій частині речення.',
            rightExample: `${R("I'll text")} you when I get home.`,
            rightUa: 'Напишу тобі, коли прийду додому.',
            lifehack: '«When I will…» звучить як калька з «коли я прийду». В англійській після when — Present.'
        },
        {
            id: 'continuous_vs_perfect',
            visual: AT_VS_BY,
            title: 'will be doing vs will have done',
            subtitle: 'У процесі чи вже готово?',
            leftName: 'will be doing', leftTag: 'Буде в процесі',
            leftRule: 'О певній годині дія триватиме.',
            leftExample: `At 3 pm I ${L("'ll be running")} the regression.`,
            leftUa: 'О 15:00 я якраз ганятиму регресію.',
            rightName: 'will have done', rightTag: 'Буде завершено',
            rightRule: 'До певного моменту дія завершиться.',
            rightExample: `By 3 pm I ${R("'ll have finished")} the regression.`,
            rightUa: 'До 15:00 я вже закінчу регресію.',
            lifehack: 'at 3 pm → be doing (у процесі). by 3 pm → have done (вже готово).'
        },
        {
            id: 'shall_vs_will_you',
            title: 'Shall I…? vs Will you…?',
            subtitle: 'Пропоную чи прошу?',
            leftName: 'Shall I / we…?', leftTag: 'Пропозиція',
            leftRule: 'Пропонуєш зробити щось сам або разом.',
            leftExample: `${L('Shall I')} share my screen?`,
            leftUa: 'Мені показати екран?',
            rightName: 'Will / Would you…?', rightTag: 'Прохання',
            rightRule: 'Просиш когось іншого.',
            rightExample: `${R('Will you')} share your screen, please?`,
            rightUa: 'Покажеш, будь ласка, свій екран?',
            lifehack: 'Shall I…? = «Мені…?». Will you…? = «Ти не міг би…?». Would you…? — ще ввічливіше.'
        }
    ];

    // -------------------------------------------------------------
    // 3. TRAINER QUESTIONS (24 REAL-LIFE SITUATIONS)
    // -------------------------------------------------------------
    const QUESTIONS_DB = [
        {
            id: 1, type: 'will_going', tricky: false, category: 'will: рішення зараз',
            context: 'Телефон у переговорній дзвонить, а всі зайняті.',
            sentence: 'Don\'t worry, I ___ get it!',
            translation: 'Не хвилюйтеся, я візьму!',
            options: ['will', 'am going to', 'am', 'do'], correct: 0, tenseName: 'will',
            explanation: 'Рішення в момент розмови → will.', visualHint: 'вирішив щойно → will'
        },
        {
            id: 2, type: 'will_going', tricky: true, category: 'going to: план',
            context: 'Ви з партнером уже кілька місяців відкладаєте гроші.',
            sentence: 'We\'ve decided: we ___ buy a flat next year.',
            translation: 'Ми вирішили: наступного року купуємо квартиру.',
            options: ['are going to', 'will', 'would', 'did'], correct: 0, tenseName: 'be going to',
            explanation: 'Рішення вже ухвалено заздалегідь → going to.', visualHint: 'вже вирішено → going to'
        },
        {
            id: 3, type: 'will_going', tricky: true, category: 'going to: ознаки',
            context: 'Виходиш з офісу й бачиш чорні хмари.',
            sentence: 'Look at those clouds! It ___ rain.',
            translation: 'Глянь на ті хмари! Зараз буде дощ.',
            options: ['is going to', 'would', 'rains', 'is raining'], correct: 0, tenseName: 'be going to',
            explanation: 'Прогноз за видимими ознаками (хмари) → going to.', visualHint: '☁️ бачу → going to'
        },
        {
            id: 4, type: 'will_going', tricky: false, category: 'will: думка',
            context: 'Обговорюєте новий дизайн перед показом клієнту.',
            sentence: 'I think the client ___ like the new design.',
            translation: 'Думаю, клієнтові сподобається новий дизайн.',
            options: ['will', 'is going', 'is liking', 'likes going'], correct: 0, tenseName: 'will',
            explanation: 'I think + прогноз-думка → will.', visualHint: 'I think → will'
        },
        {
            id: 5, type: 'will_going', tricky: false, category: 'will: пропозиція допомоги',
            context: 'Колега несе важку коробку з ноутбуками.',
            sentence: '“This box is so heavy.” — “Wait, I ___ help you.”',
            translation: '«Ця коробка така важка». — «Почекай, я допоможу».',
            options: ['will', 'am going to', 'am helping', 'helped'], correct: 0, tenseName: 'will',
            explanation: 'Спонтанна пропозиція допомоги → will.', visualHint: 'спонтанно → will'
        },
        {
            id: 6, type: 'will_going', tricky: false, category: "won't: обіцянка",
            context: 'Колега поділилася секретом про звільнення.',
            sentence: 'Don\'t worry, I ___ tell anyone. I promise.',
            translation: 'Не хвилюйся, я нікому не скажу. Обіцяю.',
            options: ['won\'t', 'am not going', 'don\'t going', 'doesn\'t'], correct: 0, tenseName: "won't",
            explanation: 'Обіцянка → will / won\'t.', visualHint: 'I promise → won\'t'
        },
        {
            id: 7, type: 'will_going', tricky: true, category: "won't = не працює",
            context: 'Пишеш у підтримку про проблему з ноутбуком.',
            sentence: 'My laptop ___ start — I think the battery is dead.',
            translation: 'Мій ноутбук не вмикається — думаю, батарея сіла.',
            options: ['won\'t', 'not will', 'don\'t', 'isn\'t start'], correct: 0, tenseName: "won't",
            explanation: 'Won\'t = «відмовляється» працювати.', visualHint: 'won\'t start'
        },
        {
            id: 8, type: 'will_going', tricky: true, category: 'was going to',
            context: 'Друг ображається, що ти не подзвонив.',
            sentence: 'I was going to call you, but I ___.',
            translation: 'Я збирався тобі подзвонити, але забув.',
            options: ['forgot', 'will forget', 'am forgetting', 'forget'], correct: 0, tenseName: 'was going to',
            explanation: 'План у минулому не здійснився → was going to …, but + Past Simple.', visualHint: 'was going to …, but …'
        },
        {
            id: 9, type: 'present', tricky: false, category: 'Present Continuous: домовленість',
            context: 'Колега кличе на обід завтра о четвертій.',
            sentence: 'Sorry, I ___ the dentist at 4 tomorrow — I booked it last week.',
            translation: 'Вибач, завтра о четвертій я йду до стоматолога — записався минулого тижня.',
            options: ['am seeing', 'will see', 'see', 'saw'], correct: 0, tenseName: 'Present Continuous',
            explanation: 'Домовленість з конкретним часом → Present Continuous.', visualHint: '📅 записаний → am seeing'
        },
        {
            id: 10, type: 'present', tricky: false, category: 'Present Simple: розклад',
            context: 'Перевіряєш квиток на ранковий потяг.',
            sentence: 'Hurry up! Our train ___ at 7:40.',
            translation: 'Швидше! Наш потяг відправляється о 7:40.',
            options: ['leaves', 'will leaving', 'left', 'leave'], correct: 0, tenseName: 'Present Simple',
            explanation: 'Офіційний розклад → Present Simple.', visualHint: '🚆 розклад → Simple'
        },
        {
            id: 11, type: 'present', tricky: true, category: 'Питання про плани',
            context: 'У п\'ятницю ввечері питаєш колегу про вихідні.',
            sentence: 'What ___ this weekend? Any plans?',
            translation: 'Що робиш на вихідних? Є плани?',
            options: ['are you doing', 'do you do', 'will you doing', 'did you do'], correct: 0, tenseName: 'Present Continuous',
            explanation: 'Найприродніше питання про плани → What are you doing…?', visualHint: 'What are you doing + час?'
        },
        {
            id: 12, type: 'present', tricky: false, category: 'Present Simple: розклад',
            context: 'Розсилаєш команді анонс конференції.',
            sentence: 'The conference ___ on 12 May at 10 am.',
            translation: 'Конференція починається 12 травня о 10:00.',
            options: ['starts', 'is start', 'will starting', 'start'], correct: 0, tenseName: 'Present Simple',
            explanation: 'Подія за програмою → Present Simple з -s.', visualHint: 'програма → starts'
        },
        {
            id: 13, type: 'grammar', tricky: true, category: 'when + Present',
            context: 'Друг просить написати, коли доберешся.',
            sentence: 'I\'ll text you when I ___ home.',
            translation: 'Напишу тобі, коли прийду додому.',
            options: ['get', 'will get', 'am going to get', 'got'], correct: 0, tenseName: 'when + Present',
            explanation: 'Після when — теперішній час, навіть про майбутнє.', visualHint: 'when + Present'
        },
        {
            id: 14, type: 'grammar', tricky: true, category: 'as soon as + Present',
            context: 'Лід питає, коли буде реліз.',
            sentence: 'We\'ll release as soon as the build ___ green.',
            translation: 'Зарелізимо, щойно збірка стане зеленою.',
            options: ['is', 'will be', 'was', 'be'], correct: 0, tenseName: 'as soon as + Present',
            explanation: 'Після as soon as — Present, не will.', visualHint: 'as soon as + Present'
        },
        {
            id: 15, type: 'grammar', tricky: false, category: 'until + Present',
            context: 'Чекаєш колег перед початком зустрічі.',
            sentence: 'We won\'t start until everyone ___.',
            translation: 'Ми не почнемо, доки всі не прийдуть.',
            options: ['arrives', 'will arrive', 'arrive', 'arrived'], correct: 0, tenseName: 'until + Present',
            explanation: 'Після until — Present; everyone → однина (arrives).', visualHint: 'until + Present'
        },
        {
            id: 16, type: 'grammar', tricky: false, category: 'if + Present',
            context: 'Плануєте пікнік на вихідних.',
            sentence: 'If it ___ tomorrow, we\'ll stay at home.',
            translation: 'Якщо завтра буде дощ, ми лишимося вдома.',
            options: ['rains', 'will rain', 'rain', 'rained'], correct: 0, tenseName: 'First Conditional',
            explanation: 'Після if — Present (First Conditional), will — в іншій частині.', visualHint: 'if + Present, will + V'
        },
        {
            id: 17, type: 'grammar', tricky: true, category: 'Shall I…?',
            context: 'У кімнаті душно, а ти сидиш біля вікна.',
            sentence: 'It\'s hot in here. ___ I open the window?',
            translation: 'Тут спекотно. Відчинити вікно?',
            options: ['Shall', 'Will', 'Do', 'Am'], correct: 0, tenseName: 'Shall I…?',
            explanation: 'Пропонуєш щось зробити сам → Shall I…?', visualHint: 'пропоную → Shall I'
        },
        {
            id: 18, type: 'grammar', tricky: false, category: 'Will you…?',
            context: 'Просиш колегу допомогти з тестом.',
            sentence: '___ you help me with this test, please?',
            translation: 'Допоможеш мені з цим тестом, будь ласка?',
            options: ['Will', 'Shall', 'Are', 'Do'], correct: 0, tenseName: 'Will you…?',
            explanation: 'Прохання до іншої людини → Will (Would) you…?', visualHint: 'прошу → Will you'
        },
        {
            id: 19, type: 'advanced', tricky: false, category: 'Future Continuous',
            context: 'Мрієш про відпустку на нудному мітингу.',
            sentence: 'This time tomorrow I ___ on a beach in Spain.',
            translation: 'Завтра о цій порі я лежатиму на пляжі в Іспанії.',
            options: ['will be lying', 'will lie', 'lie', 'am going lie'], correct: 0, tenseName: 'Future Continuous',
            explanation: 'Процес у конкретний момент майбутнього → will be + V-ing.', visualHint: 'this time tomorrow → will be -ing'
        },
        {
            id: 20, type: 'advanced', tricky: true, category: 'Future Perfect',
            context: 'Даєш лідові оцінку на спринт.',
            sentence: 'By Friday we ___ all the regression tests.',
            translation: 'До п\'ятниці ми завершимо всі регресійні тести.',
            options: ['will have finished', 'will finish', 'finish', 'are finishing'], correct: 0, tenseName: 'Future Perfect',
            explanation: 'By + момент → завершено до нього → will have + V3.', visualHint: 'by Friday → will have V3'
        },
        {
            id: 21, type: 'advanced', tricky: false, category: 'be about to',
            context: 'Колега затримується на кухні, а дзвінок з клієнтом вже за хвилину.',
            sentence: 'Hurry up! The call is ___ start.',
            translation: 'Швидше! Дзвінок от-от почнеться.',
            options: ['about to', 'going', 'will', 'near to'], correct: 0, tenseName: 'be about to',
            explanation: 'Ось-ось → be about to + V.', visualHint: '⏱️ за мить → about to'
        },
        {
            id: 22, type: 'advanced', tricky: true, category: 'Future Continuous',
            context: 'Друг хоче подзвонити ввечері.',
            sentence: 'Don\'t call me at 8 — I ___ dinner with my parents.',
            translation: 'Не дзвони о восьмій — я вечерятиму з батьками.',
            options: ['will be having', 'will have had', 'have', 'had'], correct: 0, tenseName: 'Future Continuous',
            explanation: 'О восьмій дія буде в процесі → will be having.', visualHint: 'at 8 → will be -ing'
        },
        {
            id: 23, type: 'advanced', tricky: false, category: 'might',
            context: 'Пишеш у чат, де працюватимеш завтра.',
            sentence: 'I\'m not sure yet, but I ___ work from home tomorrow.',
            translation: 'Ще не впевнений, але, може, завтра попрацюю з дому.',
            options: ['might', 'will', 'am going to', 'am'], correct: 0, tenseName: 'might',
            explanation: '«Not sure» → невпевненість → might.', visualHint: '50/50 → might'
        },
        {
            id: 24, type: 'advanced', tricky: true, category: 'Future Perfect: тривалість',
            context: 'Рахуєш, скільки працюєш у компанії.',
            sentence: 'By the end of the year, I ___ here for five years.',
            translation: 'До кінця року буде п\'ять років, як я тут працюю.',
            options: ['will have worked', 'will work', 'am working', 'work'], correct: 0, tenseName: 'Future Perfect',
            explanation: 'By + період до моменту → will have worked.', visualHint: 'by + for 5 years → will have V3'
        }
    ];

    // -------------------------------------------------------------
    // 4. WRITE IT YOURSELF: choose and build the future form
    // -------------------------------------------------------------
    const WRITE_TASKS = [
        {
            id: 'w1', category: 'will: рішення зараз', context: 'Хтось стукає у двері офісу.',
            sentence: 'Someone\'s at the door. I ___ it!', verb: 'get — вирішив щойно',
            translation: 'Хтось стукає. Я відчиню!',
            answers: ['will get'], hint: 'Рішення в моменті.',
            explanation: 'Спонтанне рішення → will get.'
        },
        {
            id: 'w2', category: 'going to: план', context: 'Ділишся цілями на рік.',
            sentence: 'This year I ___ Python.', verb: 'learn — план',
            translation: 'Цього року я збираюся вивчити Python.',
            answers: ['am going to learn', 'will learn'], hint: 'Намір, вирішений раніше.',
            explanation: 'План-намір → am going to learn.'
        },
        {
            id: 'w3', category: 'going to: ознаки', context: 'Небо затягнуло чорними хмарами.',
            sentence: 'Take an umbrella — it ___.', verb: 'rain — є ознаки',
            translation: 'Візьми парасольку — зараз буде дощ.',
            answers: ['is going to rain'], hint: 'Бачиш хмари.',
            explanation: 'Прогноз за ознаками → is going to rain.'
        },
        {
            id: 'w4', category: 'will: обіцянка', context: 'Обіцяєш клієнтові відповідь.',
            sentence: 'I ___ you back tomorrow morning, I promise.', verb: 'call — обіцянка',
            translation: 'Я передзвоню вам завтра зранку, обіцяю.',
            answers: ['will call'], hint: 'I promise → ?',
            explanation: 'Обіцянка → will call.'
        },
        {
            id: 'w5', category: 'Present Continuous: домовленість', context: 'Зустріч уже в календарі.',
            sentence: 'We ___ the client at 10 tomorrow.', verb: 'meet — домовлено',
            translation: 'Завтра о десятій ми зустрічаємося з клієнтом.',
            answers: ['are meeting'], hint: 'Є в календарі.',
            explanation: 'Домовленість → are meeting.'
        },
        {
            id: 'w6', category: 'Present Simple: розклад', context: 'Нагадуєш команді про вебінар.',
            sentence: 'Don\'t forget: the webinar ___ at 6 pm.', verb: 'start — розклад',
            translation: 'Не забудьте: вебінар починається о 18:00.',
            answers: ['starts'], hint: 'Офіційний розклад.',
            explanation: 'Розклад → starts.'
        },
        {
            id: 'w7', category: 'when + Present', context: 'Обіцяєш колезі повідомити.',
            sentence: 'I\'ll message you when I ___ the tests.', verb: 'finish',
            translation: 'Напишу тобі, коли закінчу тести.',
            answers: ['finish'], hint: 'Після when — без will.',
            explanation: 'when + Present → finish.'
        },
        {
            id: 'w8', category: 'as soon as + Present', context: 'Плануєте деплой.',
            sentence: 'As soon as the fix ___ ready, we\'ll deploy it.', verb: 'be',
            translation: 'Щойно виправлення буде готове, ми його задеплоїмо.',
            answers: ['is'], hint: 'Після as soon as — Present.',
            explanation: 'as soon as + Present → is.'
        },
        {
            id: 'w9', category: 'Shall I…?', context: 'Пропонуєш колезі допомогу з торбами.',
            sentence: '___ I help you with those bags?', verb: 'пропоную',
            translation: 'Допомогти тобі з торбами?',
            answers: ['shall'], hint: 'Пропозиція від себе.',
            explanation: 'Пропозиція → Shall I…?'
        },
        {
            id: 'w10', category: "won't", context: 'Пишеш у підтримку.',
            sentence: 'The app ___ after the update.', verb: 'not load — «відмовляється»',
            translation: 'Застосунок не завантажується після оновлення.',
            answers: ['will not load'], hint: 'will + not.',
            explanation: 'Не працює → won\'t load.'
        },
        {
            id: 'w11', category: 'Future Continuous', context: 'Колега хоче зідзвонитися о 10.',
            sentence: 'At 10 tomorrow I ___ the demo, so let\'s talk at 11.', verb: 'run — буду в процесі',
            translation: 'Завтра о 10 я якраз проводитиму демо, тож давай поговоримо об 11.',
            answers: ['will be running'], hint: 'will be + -ing.',
            explanation: 'У процесі в момент → will be running.'
        },
        {
            id: 'w12', category: 'Future Perfect', context: 'Даєш оцінку менеджеру.',
            sentence: 'By Monday we ___ the migration.', verb: 'finish — до моменту',
            translation: 'До понеділка ми завершимо міграцію.',
            answers: ['will have finished'], hint: 'by + момент → will have + V3.',
            explanation: 'Завершено до моменту → will have finished.'
        },
        {
            id: 'w13', category: 'be about to', context: 'Колега підходить поговорити, а ти вже вдягаєш куртку.',
            sentence: 'Sorry, I\'m ___ leave — can we talk tomorrow?', verb: 'ось-ось',
            translation: 'Вибач, я вже виходжу — можемо поговорити завтра?',
            answers: ['about to'], hint: 'be + ? + V.',
            explanation: 'Ось-ось → about to.'
        },
        {
            id: 'w14', category: 'might', context: 'Прогноз погоди не певний.',
            sentence: 'Take a jacket, it ___ get cold later.', verb: 'може',
            translation: 'Візьми куртку, пізніше може похолоднішати.',
            answers: ['might', 'may', 'could'], hint: 'Не впевнений.',
            explanation: 'Можливо → might (may, could).'
        },
        {
            id: 'w15', category: 'was going to', context: 'Пояснюєш, чому не відписав.',
            sentence: 'I ___ reply, but the meeting ran late.', verb: 'збирався',
            translation: 'Я збирався відповісти, але мітинг затягнувся.',
            answers: ['was going to'], hint: 'План у минулому, що не здійснився.',
            explanation: 'was going to + V.'
        },
        {
            id: 'w16', category: 'Питання про плани', context: 'Друг їде у відрядження завтра.',
            sentence: 'What time ___ tomorrow?', verb: 'you / leave — плани',
            translation: 'О котрій ти завтра виїжджаєш?',
            answers: ['are you leaving'], hint: 'Домовленість → Present Continuous.',
            explanation: 'Питання про плани → are you leaving?'
        }
    ];

    EP.registerTopic({
        id: 'future-forms',
        title: 'Future Forms',
        brand: { main: 'Future', accent: 'Forms' },
        subtitle: 'will, going to і теперішні часи: як говорити про майбутнє',
        footerTip: 'Порада: вирішив щойно — <b>will</b>, вже вирішено — <b>going to</b>, в календарі — <b>I\'m meeting</b>, за розкладом — <b>it starts</b>. Після <b>when / if</b> — без will.',
        modules: ['overview', 'versus', 'trainer', 'write'],

        overview: {
            tabLabel: '🧭 Карта',
            intro: {
                label: '💡 В англійській немає одного «майбутнього часу»',
                visual: PLAN,
                html: [
                    'Українською ми просто кажемо «зроблю» чи «буду робити».',
                    'Англійською форму обирають за тим, <b>наскільки план вже визначений</b>: щойно спало на думку, вже вирішено, домовлено з людьми чи стоїть в офіційному розкладі.'
                ]
            },
            columns: [
                { id: 'will', label: 'WILL', hint: 'Рішення зараз, думка, обіцянка', tone: 'emerald' },
                { id: 'going', label: 'BE GOING TO', hint: 'План-намір, є ознаки', tone: 'violet' },
                { id: 'present', label: 'ТЕПЕРІШНІ ДЛЯ МАЙБУТНЬОГО', hint: 'Домовленості, розклад, when / if', tone: 'sky' },
                { id: 'advanced', label: 'ЩЕ ФОРМИ', hint: 'will be doing, will have done, about to, might', tone: 'amber' }
            ],
            items: ITEMS
        },

        versus: {
            tabLabel: '⚔️ Битва',
            title: '⚔️ Битва майбутнього: яка форма точніша?',
            description: 'Обери пару і подивись, як змінюється відтінок значення.',
            pairs: VERSUS_PAIRS
        },

        trainer: {
            tabLabel: '🎯 Тренажер',
            filters: [
                { id: 'will_going', label: 'will чи going to', match: { type: 'will_going' } },
                { id: 'present', label: 'Теперішні для майбутнього', match: { type: 'present' } },
                { id: 'grammar', label: 'when / if, Shall / Will', match: { type: 'grammar' } },
                { id: 'advanced', label: 'will be doing, will have done…', match: { type: 'advanced' } },
                { id: 'tricky', label: '🔥 Складні випадки', match: { tricky: true } }
            ],
            questions: QUESTIONS_DB
        },

        write: {
            tabLabel: '✍️ Написати',
            intro: {
                label: '✍️ Обери форму майбутнього сам',
                html: [
                    'У дужках — дієслово й підказка, наскільки визначений план. Впиши правильну форму.',
                    'Наприклад: <i>(meet — домовлено)</i> → <b>are meeting</b>.',
                    'Скорочення (<i>won\'t</i>, <i>I\'ll</i>) теж зараховуються.'
                ]
            },
            tasks: WRITE_TASKS
        }
    });
})();
