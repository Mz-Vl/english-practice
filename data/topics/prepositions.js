/**
 * Topic: Prepositions (time, place, and prepositions after verbs and adjectives).
 *
 * This file holds CONTENT ONLY. Rendering logic lives in assets/js/modules/*.
 * HTML fields (exampleEn, leftExample, rightExample, intro.html) are inserted as markup;
 * every other field is rendered as plain text.
 */
(function () {
    // Highlight styles (full class names so Tailwind can find them).
    const HL = 'text-violet-300 underline decoration-2 underline-offset-4';
    const MARK_LEFT = 'bg-sky-200 dark:bg-sky-900/80 dark:text-sky-200 px-1 rounded';
    const MARK_RIGHT = 'bg-emerald-200 dark:bg-emerald-900/80 dark:text-emerald-200 px-1 rounded';

    const pr = text => `<span class="${HL}">${text}</span>`;
    const L = text => `<mark class="${MARK_LEFT}">${text}</mark>`;
    const R = text => `<mark class="${MARK_RIGHT}">${text}</mark>`;

    /** The "no preposition" option in the trainer. */
    const NONE = '— (без прийменника)';


    // Memory pictures (rendered by assets/js/core/visuals.js).
    const tl = (title, marks, caption) => ({ type: 'timeline', title, marks, caption });
    const tr = (title, fromLabel, from, toLabel, to, caption) => ({ type: 'transform', title, fromLabel, from, toLabel, to, caption });
    /** A word of a transform: same `k` in both sentences = the same word moving. */
    const T = (t, k, hl) => ({ t, k: k || t, hl: !!hl });
    const at = (scale, active, caption) => Object.assign({}, scale, { active }, caption ? { caption } : {});

    const TIME_BOXES = {
        type: 'nested', title: 'Час: від великого до точного',
        layers: [
            { label: 'in', note: 'період', example: 'in May, in 2025, in the morning' },
            { label: 'on', note: 'день, дата', example: 'on Monday, on 5 May' },
            { label: 'at', note: 'точний момент', example: 'at 5 pm, at night' }
        ]
    };
    const PLACE_BOXES = {
        type: 'nested', title: 'Місце: від простору до точки',
        layers: [
            { label: 'in', note: 'всередині, є межі', example: 'in Kyiv, in the room' },
            { label: 'on', note: 'поверхня, лінія', example: 'on the table, on the 3rd floor' },
            { label: 'at', note: 'точка на мапі', example: 'at the bus stop, at the door' }
        ]
    };
    const box = (spec, active, caption) => Object.assign({}, spec, { active }, caption ? { caption } : {});
    const FOR_SINCE = tl('Тривалість чи точка старту?', [
        { kind: 'point', at: 20, label: 'since 2021 — коли почалося', tone: 'violet' },
        { kind: 'span', from: 20, to: 50, label: 'for 3 years — скільки триває', tone: 'emerald' }
    ]);
    const BY_UNTIL = tl('Дедлайн чи весь час до?', [
        { kind: 'span', from: 50, to: 80, label: 'work until 6 — дія триває до кінця', tone: 'sky' },
        { kind: 'point', at: 68, label: 'finish by 6 — будь-коли, але не пізніше', tone: 'emerald' },
        { kind: 'point', at: 80, label: '6 pm', tone: 'rose' }
    ]);

    // -------------------------------------------------------------
    // 1. OVERVIEW
    // -------------------------------------------------------------
    const ITEMS = [
        {
            id: 'time_at',
            visual: box(TIME_BOXES, 'at'),
            column: 'time',
            name: 'at + точний час',
            short: 'Точка на годиннику та короткі моменти',
            flow: [{ label: 'Що', value: 'точка в часі' }, { label: 'Приклад', value: 'at 5 PM' }],
            formula: [
                { label: 'Години', value: 'at 10 AM, at noon, at midnight' },
                { label: 'Сталі вирази', value: 'at night, at the weekend (UK), at Christmas, at the moment' }
            ],
            essence: 'Конкретна мить: година, полудень, «зараз», свято як момент.',
            nuance: 'At night — але in the morning / afternoon / evening. Це треба просто запам\'ятати.',
            markers: ['at 9:30', 'at noon', 'at night', 'at the moment', 'at the end of'],
            scenarioTag: 'Розклад',
            exampleEn: `Our stand-up starts ${pr('at')} 10 AM sharp.`,
            exampleUa: 'Наш стендап починається рівно о 10:00.',
            exampleWhy: 'Точний час на годиннику → at.'
        },
        {
            id: 'time_on',
            visual: box(TIME_BOXES, 'on'),
            column: 'time',
            name: 'on + день',
            short: 'Дні тижня, дати, конкретні дні',
            flow: [{ label: 'Що', value: 'один день' }, { label: 'Приклад', value: 'on Monday' }],
            formula: [
                { label: 'День / дата', value: 'on Monday, on 5 May, on my birthday' },
                { label: 'День + частина дня', value: 'on Monday morning, on Friday night' }
            ],
            essence: 'Усе, що займає один день: дні тижня, дати, свята-дні.',
            nuance: 'Пастка: in the morning, але on Monday morning — щойно з\'являється конкретний день, перемагає on.',
            markers: ['on Monday', 'on 1 June', 'on my birthday', 'on weekdays'],
            scenarioTag: 'Дедлайн',
            exampleEn: `The release is planned ${pr('on')} Thursday, 12 June.`,
            exampleUa: 'Реліз заплановано на четвер, 12 червня.',
            exampleWhy: 'Конкретний день → on.'
        },
        {
            id: 'time_in',
            visual: box(TIME_BOXES, 'in'),
            column: 'time',
            name: 'in + період',
            short: 'Місяці, роки, сезони, частини дня',
            flow: [{ label: 'Що', value: 'довгий проміжок' }, { label: 'Приклад', value: 'in May' }],
            formula: [
                { label: 'Періоди', value: 'in May, in 2025, in summer, in the morning' },
                { label: '«Через» (у майбутньому)', value: 'in two hours, in a week' }
            ],
            essence: 'Довші періоди: частини дня, місяці, сезони, роки, століття.',
            nuance: 'In + проміжок часу у майбутньому = «через»: «I\'ll be back in ten minutes» — повернуся через десять хвилин (а не «протягом»).',
            markers: ['in June', 'in 2021', 'in the evening', 'in two days'],
            scenarioTag: 'Кар\'єра',
            exampleEn: `I moved into testing ${pr('in')} 2021, and I'll be a senior ${pr('in')} a year.`,
            exampleUa: 'Я прийшов у тестування у 2021-му, а через рік буду сеньйором.',
            exampleWhy: 'Рік → in 2021; «через рік» → in a year.'
        },
        {
            id: 'time_duration',
            visual: FOR_SINCE,
            column: 'time',
            name: 'for / since / during / by / until',
            short: 'Тривалість, початок і межі',
            flow: [{ label: 'Скільки триває', value: 'for' }, { label: 'Звідколи', value: 'since' }],
            formula: [
                { label: 'Тривалість', value: 'for 3 years · since 2021 · during the meeting' },
                { label: 'Межа', value: 'by Friday (не пізніше) · until Friday (аж до)' }
            ],
            essence: 'For — скільки; since — з якого моменту; during — коли саме; by — дедлайн; until — аж до.',
            nuance: 'For і since часто з Present Perfect: «I\'ve worked here for 3 years / since 2021». By Friday = будь-коли до п\'ятниці; until Friday = безперервно аж до п\'ятниці.',
            markers: ['for two weeks', 'since Monday', 'during the call', 'by 5 PM', 'until midnight'],
            scenarioTag: 'Досвід роботи',
            exampleEn: `I've worked here ${pr('for')} three years — ${pr('since')} 2022.`,
            exampleUa: 'Я працюю тут три роки — з 2022-го.',
            exampleWhy: 'Тривалість → for; точка початку → since.'
        },
        {
            id: 'place_at',
            visual: box(PLACE_BOXES, 'at'),
            column: 'place',
            name: 'at + точка',
            short: 'Місце як точка на мапі чи подія',
            flow: [{ label: 'Що', value: 'точка / адреса' }, { label: 'Приклад', value: 'at the station' }],
            formula: [
                { label: 'Точка', value: 'at the bus stop, at the door, at 12 Main Street' },
                { label: 'Заклад / подія', value: 'at work, at home, at the office, at a conference' }
            ],
            essence: 'Коли місце — точка зустрічі чи «пункт», а не простір навколо тебе.',
            nuance: 'Тут неважливо, всередині ти чи ні. «I\'m at the office» = я на роботі (в офісі як пункті). Також at home, at work, at school.',
            markers: ['at the entrance', 'at home', 'at work', 'at a party', 'at the airport'],
            scenarioTag: 'Зустріч',
            exampleEn: `Let's meet ${pr('at')} the main entrance ${pr('at')} 6.`,
            exampleUa: 'Зустріньмося біля головного входу о 6.',
            exampleWhy: 'Вхід — точка зустрічі → at.'
        },
        {
            id: 'place_in',
            visual: box(PLACE_BOXES, 'in'),
            column: 'place',
            name: 'in + всередині',
            short: 'Простір з межами: кімната, місто, країна',
            flow: [{ label: 'Що', value: 'всередині меж' }, { label: 'Приклад', value: 'in Kyiv' }],
            formula: [
                { label: 'Приміщення', value: 'in the room, in the kitchen, in a meeting' },
                { label: 'Території / зображення', value: 'in Kyiv, in Ukraine, in the photo, in the picture' }
            ],
            essence: 'Щось усередині простору з межами: кімната, будівля, місто, країна, картинка.',
            nuance: 'Пастка: українське «на фото / на картинці» → англійською in the photo, in the picture. Також in the street (UK) / on the street (US).',
            markers: ['in the room', 'in Lviv', 'in the photo', 'in the car', 'in a queue'],
            scenarioTag: 'Фото',
            exampleEn: `That's me ${pr('in')} the photo — ${pr('in')} Lviv, 2019.`,
            exampleUa: 'Це я на фото — у Львові, 2019 рік.',
            exampleWhy: 'Люди всередині зображення → in the photo; місто → in.'
        },
        {
            id: 'place_on',
            visual: box(PLACE_BOXES, 'on'),
            column: 'place',
            name: 'on + поверхня',
            short: 'Поверх, стіна, сайт, громадський транспорт',
            flow: [{ label: 'Що', value: 'на поверхні / лінії' }, { label: 'Приклад', value: 'on the wall' }],
            formula: [
                { label: 'Поверхня', value: 'on the table, on the wall, on the 3rd floor' },
                { label: 'Онлайн і транспорт', value: 'on the website, on YouTube, on the bus, on a plane' }
            ],
            essence: 'Щось на поверхні, на лінії чи «на платформі» — від столу до сайту.',
            nuance: 'Поверх — завжди on: on the third floor. Сайти й соцмережі — on: on LinkedIn, on the website.',
            markers: ['on the floor', 'on the 5th floor', 'on the website', 'on LinkedIn', 'on the right'],
            scenarioTag: 'Офіс',
            exampleEn: `Our office is ${pr('on')} the fifth floor — the address is ${pr('on')} the website.`,
            exampleUa: 'Наш офіс на п\'ятому поверсі — адреса є на сайті.',
            exampleWhy: 'Поверх і сайт → on.'
        },
        {
            id: 'movement',
            column: 'movement',
            name: 'to / arrive in / arrive at',
            short: 'Рух і прибуття',
            flow: [{ label: 'Рух куди', value: 'go to' }, { label: 'Прибуття', value: 'arrive in / at' }],
            formula: [
                { label: 'Напрямок', value: 'go to work, fly to Warsaw, come to the party' },
                { label: 'Прибуття (НЕ to!)', value: 'arrive in Kyiv (місто) · arrive at the airport (пункт)' }
            ],
            essence: 'To — рух у напрямку; arrive — без to: in для міст і країн, at для будівель і пунктів.',
            nuance: '«Arrive to» — одна з найчастіших помилок. Також: go home, come home — без to (home тут прислівник).',
            markers: ['go to', 'arrive in', 'arrive at', 'get to', 'go home'],
            scenarioTag: 'Подорож',
            exampleEn: `We ${pr('arrived in')} Warsaw at midnight and got ${pr('to')} the hotel an hour later.`,
            exampleUa: 'Ми прибули до Варшави опівночі, а до готелю дісталися за годину.',
            exampleWhy: 'Arrive + місто → in; get + напрямок → to.'
        },
        {
            id: 'transport',
            column: 'movement',
            name: 'by bus / on the bus / in the car',
            short: 'Транспорт',
            flow: [{ label: 'Спосіб', value: 'by bus' }, { label: 'Де ти зараз', value: 'on the bus / in the car' }],
            formula: [
                { label: 'Як добираєшся', value: 'by bus, by car, by train — але on foot' },
                { label: 'Де ти зараз', value: 'on the bus / train / plane, in the car / taxi' }
            ],
            essence: 'By — спосіб пересування; on / in — де ти фізично перебуваєш.',
            nuance: 'Великий транспорт, де можна стояти й ходити, — on (on the bus). Маленький, де лише сидиш, — in (in the car, in a taxi). Пішки — on foot.',
            markers: ['by bus', 'on foot', 'on the train', 'in a taxi', 'get on / get in'],
            scenarioTag: 'Дорога на роботу',
            exampleEn: `I usually go ${pr('by')} metro, but today I'm ${pr('in')} a taxi.`,
            exampleUa: 'Зазвичай я їжджу на метро, але сьогодні я в таксі.',
            exampleWhy: 'Спосіб → by metro; зараз у маленькому транспорті → in a taxi.'
        },
        {
            id: 'verbs',
            column: 'dependent',
            name: 'Дієслово + прийменник',
            short: 'depend on, listen to, wait for…',
            flow: [{ label: 'Українською', value: 'залежати ВІД' }, { label: 'Англійською', value: 'depend ON' }],
            formula: [
                { label: 'З прийменником', value: 'depend on, listen to, wait for, look for, pay for, agree with' },
                { label: 'БЕЗ прийменника', value: 'discuss sth, explain sth to sb, enter the room, call sb' }
            ],
            essence: 'Прийменник «прикріплений» до дієслова — його треба вчити разом із дієсловом.',
            nuance: 'Дослівний переклад підводить: залежати від → depend on (не from); обговорювати щось → discuss sth (без about); пояснити мені → explain to me.',
            markers: ['depend on', 'listen to', 'wait for', 'discuss (—)', 'explain to'],
            scenarioTag: 'Мітинг',
            exampleEn: `It ${pr('depends on')} the budget — let's ${pr('discuss')} it tomorrow.`,
            exampleUa: 'Це залежить від бюджету — обговорімо це завтра.',
            exampleWhy: 'depend + on; discuss — без прийменника.'
        },
        {
            id: 'adjectives',
            column: 'dependent',
            name: 'Прикметник + прийменник',
            short: 'good at, interested in, afraid of…',
            flow: [{ label: 'Українською', value: 'одружений З' }, { label: 'Англійською', value: 'married TO' }],
            formula: [
                { label: 'Вміння й емоції', value: 'good at, bad at, interested in, afraid of, proud of' },
                { label: 'Стосунки й обов\'язки', value: 'married to, responsible for, angry with, similar to' }
            ],
            essence: 'Після багатьох прикметників іде свій прийменник — його теж вчимо парою.',
            nuance: 'Пастки: married with ✗ → married to ✓; afraid from ✗ → afraid of ✓; good in ✗ → good at ✓.',
            markers: ['good at', 'interested in', 'afraid of', 'married to', 'responsible for'],
            scenarioTag: 'Про себе',
            exampleEn: `I'm ${pr('good at')} finding edge cases and ${pr('interested in')} test automation.`,
            exampleUa: 'Я добре знаходжу граничні випадки й цікавлюся автоматизацією тестування.',
            exampleWhy: 'good + at (вміння); interested + in (інтерес).'
        }
    ];

    // -------------------------------------------------------------
    // 2. VERSUS
    // -------------------------------------------------------------
    const VERSUS_PAIRS = [
        {
            id: 'for_vs_since',
            visual: FOR_SINCE,
            title: 'for vs since',
            subtitle: 'Скільки триває чи відколи?',
            leftName: 'for',
            leftTag: 'Тривалість',
            leftRule: 'Відповідає на «як довго?»: період часу.',
            leftExample: `I've been learning English ${L('for')} five years.`,
            leftUa: 'Я вчу англійську вже п\'ять років.',
            rightName: 'since',
            rightTag: 'Точка початку',
            rightRule: 'Відповідає на «з якого моменту?»: дата, рік, подія.',
            rightExample: `I've been learning English ${R('since')} 2020.`,
            rightUa: 'Я вчу англійську з 2020 року.',
            lifehack: 'Після for — кількість (two days, a year, ages). Після since — момент (Monday, 2020, I was a child).'
        },
        {
            id: 'by_vs_until',
            visual: BY_UNTIL,
            title: 'by vs until',
            subtitle: 'Дедлайн чи «аж до»?',
            leftName: 'by',
            leftTag: 'Не пізніше ніж',
            leftRule: 'Дія має статися будь-коли до цього моменту.',
            leftExample: `Please send the report ${L('by')} Friday.`,
            leftUa: 'Надішли, будь ласка, звіт до п\'ятниці (не пізніше).',
            rightName: 'until',
            rightTag: 'Безперервно аж до',
            rightRule: 'Дія чи стан триває весь час до цього моменту.',
            rightExample: `I'll be on holiday ${R('until')} Friday.`,
            rightUa: 'Я у відпустці до п\'ятниці (увесь час до неї).',
            lifehack: 'Українське «до п\'ятниці» — це обидва варіанти. Дедлайн, одна дія → by. Стан, що триває → until.'
        },
        {
            id: 'in_time_vs_on_time',
            title: 'in time vs on time',
            subtitle: 'Встиг чи точно за розкладом?',
            leftName: 'in time',
            leftTag: 'Вчасно, щоб встигнути',
            leftRule: 'Достатньо рано, щоб щось зробити або не пропустити.',
            leftExample: `We got to the station just ${L('in time')} to catch the train.`,
            leftUa: 'Ми дісталися станції якраз вчасно, щоб встигнути на потяг.',
            rightName: 'on time',
            rightTag: 'Точно за планом',
            rightRule: 'Рівно в запланований час, без запізнення.',
            rightExample: `The release went out ${R('on time')}, at exactly 9:00.`,
            rightUa: 'Реліз вийшов вчасно, рівно о 9:00.',
            lifehack: 'On time = за розкладом (punctual). In time = встиг до того, як стало запізно (часто + to do / for sth).'
        },
        {
            id: 'morning_vs_monday_morning',
            visual: box(TIME_BOXES, 'on', 'Конкретний день перемагає: in the morning, але on Monday morning.'),
            title: 'in the morning vs on Monday morning',
            subtitle: 'Частина дня чи конкретний день?',
            leftName: 'in the morning',
            leftTag: 'Будь-який ранок',
            leftRule: 'Частина дня загалом: in the morning / afternoon / evening.',
            leftExample: `I go running ${L('in')} the morning.`,
            leftUa: 'Я бігаю зранку.',
            rightName: 'on Monday morning',
            rightTag: 'Конкретний день',
            rightRule: 'Щойно називаєш день — прийменник визначає день: on.',
            rightExample: `Let's call ${R('on')} Monday morning.`,
            rightUa: 'Давай созвонимося в понеділок зранку.',
            lifehack: 'Дивись на перше слово після прийменника: morning → in; Monday (morning) → on; night → at.'
        },
        {
            id: 'arrive_in_vs_at',
            title: 'arrive in vs arrive at',
            subtitle: 'Місто чи пункт? (І ніколи — arrive to)',
            leftName: 'arrive in',
            leftTag: 'Місто / країна',
            leftRule: 'Велика територія.',
            leftExample: `We ${L('arrived in')} Kraków late at night.`,
            leftUa: 'Ми прибули до Кракова пізно вночі.',
            rightName: 'arrive at',
            rightTag: 'Будівля / пункт',
            rightRule: 'Конкретне місце: вокзал, аеропорт, офіс, готель.',
            rightExample: `We ${R('arrived at')} the hotel at 2 AM.`,
            rightUa: 'Ми дісталися готелю о другій ночі.',
            lifehack: 'Arrive — без to. Хочеш to? Скажи get to: «We got to the hotel at 2 AM».'
        },
        {
            id: 'in_car_vs_on_bus',
            title: 'in the car vs on the bus',
            subtitle: 'Маленький чи великий транспорт?',
            leftName: 'in',
            leftTag: 'Лише сидиш',
            leftRule: 'Авто, таксі — маленький транспорт.',
            leftExample: `I left my laptop ${L('in')} the taxi!`,
            leftUa: 'Я залишив ноутбук у таксі!',
            rightName: 'on',
            rightTag: 'Можна ходити',
            rightRule: 'Автобус, потяг, літак, корабель.',
            rightExample: `I read a lot ${R('on')} the train.`,
            rightUa: 'Я багато читаю в потязі.',
            lifehack: 'Можеш устати й пройтися? → on. Тільки сидиш? → in. Так само get on the bus, але get in the car.'
        },
        {
            id: 'discuss_vs_talk_about',
            title: 'discuss vs talk about',
            subtitle: 'Коли прийменник зайвий',
            leftName: 'discuss + що',
            leftTag: 'Без прийменника',
            leftRule: 'Discuss — перехідне дієслово: одразу об\'єкт.',
            leftExample: `Let's ${L('discuss')} the test plan.`,
            leftUa: 'Обговорімо тест-план.',
            rightName: 'talk about + що',
            rightTag: 'З прийменником',
            rightRule: 'Talk / speak / think — потребують about.',
            rightExample: `Let's ${R('talk about')} the test plan.`,
            rightUa: 'Поговорімо про тест-план.',
            lifehack: 'Discuss about ✗, explain me ✗, enter into the room ✗. Ці дієслова — без прийменника (або explain sth to sb).'
        }
    ];

    // -------------------------------------------------------------
    // 3. TRAINER QUESTIONS (24 REAL-LIFE SITUATIONS)
    // -------------------------------------------------------------
    const QUESTIONS_DB = [
        {
            id: 1, type: 'time', tricky: false, category: 'at + час',
            context: 'Розповідаєш новому колезі про розклад команди.',
            sentence: 'Our stand-up starts ___ 10 AM every day.',
            translation: 'Наш стендап починається щодня о 10:00.',
            options: ['in', 'on', 'at', 'by'], correct: 2, tenseName: 'at',
            explanation: 'Точний час на годиннику → at.', visualHint: '[10:00 — точка] → at'
        },
        {
            id: 2, type: 'time', tricky: false, category: 'on + дата',
            context: 'Друг питає, коли в тебе день народження.',
            sentence: 'My birthday is ___ the 5th of May.',
            translation: 'Мій день народження 5 травня.',
            options: ['in', 'on', 'at', 'by'], correct: 1, tenseName: 'on',
            explanation: 'Конкретна дата (один день) → on. Якби тільки місяць — in May.', visualHint: '[Один день] → on'
        },
        {
            id: 3, type: 'time', tricky: true, category: 'in + рік',
            context: 'Розповідаєш на співбесіді, коли прийшов в IT.',
            sentence: 'I started working in IT ___ 2021.',
            translation: 'Я почав працювати в IT у 2021 році.',
            options: ['in', 'on', 'at', 'since'], correct: 0, tenseName: 'in',
            explanation: 'Рік → in. Since потребує Present Perfect: «I\'ve worked in IT since 2021». З started (Past Simple) — тільки in.',
            visualHint: '[2021 — період] → in'
        },
        {
            id: 4, type: 'time', tricky: true, category: 'on + день + частина дня',
            context: 'Домовляєшся з клієнтом про дзвінок.',
            sentence: 'I\'ll call you ___ Monday morning.',
            translation: 'Я подзвоню тобі в понеділок зранку.',
            options: ['in', 'on', 'at', 'during'], correct: 1, tenseName: 'on',
            explanation: 'In the morning, але on Monday morning: щойно є конкретний день — on.', visualHint: '[Понеділок] + morning → on'
        },
        {
            id: 5, type: 'time', tricky: false, category: 'at night',
            context: 'Скаржишся лікарю на безсоння.',
            sentence: 'I can\'t sleep ___ night.',
            translation: 'Я не можу спати вночі.',
            options: ['in', 'on', 'at', 'during'], correct: 2, tenseName: 'at night',
            explanation: 'Сталий вираз: at night (але in the morning / afternoon / evening).', visualHint: 'at night'
        },
        {
            id: 6, type: 'time', tricky: true, category: 'for + період',
            context: 'Рекрутер питає, скільки ти працюєш на поточному місці.',
            sentence: 'I\'ve worked here ___ three years.',
            translation: 'Я працюю тут три роки.',
            options: ['for', 'since', 'during', 'from'], correct: 0, tenseName: 'for',
            explanation: 'Тривалість (скільки?) → for. Since — для точки початку (since 2022).', visualHint: '[── 3 роки ──] → for'
        },
        {
            id: 7, type: 'time', tricky: true, category: 'since + момент',
            context: 'Уточнюєш, з якого року працюєш у компанії.',
            sentence: 'I\'ve worked here ___ 2022.',
            translation: 'Я працюю тут з 2022 року.',
            options: ['for', 'since', 'from', 'in'], correct: 1, tenseName: 'since',
            explanation: 'Точка початку + Present Perfect → since. «From 2022» потребує кінця: from 2022 to 2024.', visualHint: '[2022 ●──── зараз] → since'
        },
        {
            id: 8, type: 'time', tricky: true, category: 'by (дедлайн)',
            context: 'Менеджер ставить дедлайн на звіт.',
            sentence: 'Please send me the report ___ Friday — that\'s the deadline.',
            translation: 'Надішли мені звіт до п\'ятниці — це дедлайн.',
            options: ['until', 'by', 'since', 'for'], correct: 1, tenseName: 'by',
            explanation: 'Дедлайн, «не пізніше ніж» → by. Until — коли щось триває весь час аж до моменту.', visualHint: '[будь-коли ──▶ П\'ятниця ✋] → by'
        },
        {
            id: 9, type: 'time', tricky: true, category: 'until (аж до)',
            context: 'Попереджаєш дружину, що через реліз залишишся в офісі допізна.',
            sentence: 'I\'ll stay at the office ___ 8 PM.',
            translation: 'Я залишуся в офісі до 20:00.',
            options: ['by', 'until', 'since', 'for'], correct: 1, tenseName: 'until',
            explanation: 'Перебування триває безперервно аж до 20:00 → until. By — для однієї дії-дедлайну.', visualHint: '[▬▬▬▬▬▬ 20:00] → until'
        },
        {
            id: 10, type: 'time', tricky: true, category: 'during + подія',
            context: 'Пояснюєш, чому вимкнув звук на телефоні.',
            sentence: 'My phone rang ___ the meeting, so I turned it off.',
            translation: 'Мій телефон задзвонив під час зустрічі, тож я його вимкнув.',
            options: ['during', 'for', 'while', 'since'], correct: 0, tenseName: 'during',
            explanation: 'During + іменник (the meeting). While — перед реченням: while we were talking. For — тривалість.', visualHint: '[Зустріч ▬▬☎️▬▬] → during'
        },
        {
            id: 11, type: 'time', tricky: true, category: 'on time',
            context: 'Потяг відійшов точно за розкладом, рівно о 9:00.',
            sentence: 'The train left ___ time, at exactly 9:00.',
            translation: 'Потяг відійшов вчасно, рівно о 9:00.',
            options: ['in', 'on', 'at', 'by'], correct: 1, tenseName: 'on time',
            explanation: 'Точно за розкладом → on time. In time = вчасно, щоб встигнути щось зробити.', visualHint: '[Розклад 9:00 = факт 9:00] → on time'
        },
        {
            id: 12, type: 'place', tricky: false, category: 'at + точка',
            context: 'Домовляєшся з другом, де зустрітися.',
            sentence: 'Let\'s meet ___ the bus stop near the office.',
            translation: 'Зустріньмося на зупинці біля офісу.',
            options: ['in', 'on', 'at', 'to'], correct: 2, tenseName: 'at',
            explanation: 'Зупинка — точка зустрічі → at.', visualHint: '[📍 Точка] → at'
        },
        {
            id: 13, type: 'place', tricky: true, category: 'in the photo',
            context: 'Гортаєте з колегою фото з корпоративу.',
            sentence: 'Who\'s that guy ___ the photo?',
            translation: 'Хто цей хлопець на фото?',
            options: ['on', 'in', 'at', 'by'], correct: 1, tenseName: 'in the photo',
            explanation: 'Українське «на фото» → in the photo: люди всередині зображення.', visualHint: '[🖼 всередині] → in'
        },
        {
            id: 14, type: 'place', tricky: false, category: 'on + поверх',
            context: 'Пояснюєш кур\'єру, куди нести посилку.',
            sentence: 'Our office is ___ the third floor.',
            translation: 'Наш офіс на третьому поверсі.',
            options: ['in', 'on', 'at', 'by'], correct: 1, tenseName: 'on',
            explanation: 'Поверх — завжди on: on the third floor.', visualHint: '[▭ поверх] → on'
        },
        {
            id: 15, type: 'place', tricky: true, category: 'arrive in',
            context: 'Розповідаєш про нічну подорож.',
            sentence: 'We arrived ___ Kyiv late at night.',
            translation: 'Ми прибули до Києва пізно вночі.',
            options: ['to', 'in', 'at', 'on'], correct: 1, tenseName: 'arrive in',
            explanation: 'Arrive — без to. Місто чи країна → arrive in; будівля чи пункт → arrive at.', visualHint: 'arrive ✗to → in (місто)'
        },
        {
            id: 16, type: 'place', tricky: true, category: 'get on the bus',
            context: 'Автобус ось-ось рушить, а друг ще стоїть на зупинці.',
            sentence: 'Quick, get ___ the bus — it\'s leaving!',
            translation: 'Швидше, сідай в автобус — він від\'їжджає!',
            options: ['in', 'on', 'at', 'to'], correct: 1, tenseName: 'get on',
            explanation: 'Великий транспорт (автобус, потяг, літак) → get on. Маленький (авто, таксі) → get in.', visualHint: '[🚌 великий] → on'
        },
        {
            id: 17, type: 'place', tricky: false, category: 'on the website',
            context: 'Колега питає, де ти знайшов вакансію.',
            sentence: 'I saw the job ad ___ their website.',
            translation: 'Я побачив вакансію на їхньому сайті.',
            options: ['on', 'in', 'at', 'by'], correct: 0, tenseName: 'on',
            explanation: 'Сайти, соцмережі, платформи → on: on the website, on LinkedIn.', visualHint: '[🌐 платформа] → on'
        },
        {
            id: 18, type: 'dependent', tricky: true, category: 'depend on',
            context: 'Клієнт питає, коли буде готова нова фіча.',
            sentence: 'It depends ___ the budget.',
            translation: 'Це залежить від бюджету.',
            options: ['from', 'on', 'of', 'at'], correct: 1, tenseName: 'depend on',
            explanation: 'Залежати ВІД → depend ON. Дослівний переклад «from» — типова помилка.', visualHint: 'depend + on'
        },
        {
            id: 19, type: 'dependent', tricky: true, category: 'married to',
            context: 'Розповідаєш про сестру.',
            sentence: 'My sister is married ___ a doctor.',
            translation: 'Моя сестра заміжня за лікарем.',
            options: ['with', 'to', 'on', 'for'], correct: 1, tenseName: 'married to',
            explanation: 'Одружений З → married TO. А от get married to sb / marry sb (без прийменника).', visualHint: 'married + to'
        },
        {
            id: 20, type: 'dependent', tricky: true, category: 'discuss (без прийменника)',
            context: 'Пропонуєш команді зібратися після обіду.',
            sentence: 'Let\'s discuss ___ the release plan after lunch.',
            translation: 'Обговорімо план релізу після обіду.',
            options: ['about', 'on', NONE, 'of'], correct: 2, tenseName: 'discuss sth',
            explanation: 'Discuss — без прийменника: discuss the plan. Але talk about the plan.', visualHint: 'discuss + що (без about)'
        },
        {
            id: 21, type: 'dependent', tricky: false, category: 'good at',
            context: 'Розповідаєш на співбесіді про свої сильні сторони.',
            sentence: 'I\'m really good ___ finding edge cases.',
            translation: 'Я дуже добре вмію знаходити граничні випадки.',
            options: ['in', 'at', 'on', 'for'], correct: 1, tenseName: 'good at',
            explanation: 'Вміння → good at / bad at. Після прийменника — дієслово з -ing.', visualHint: 'good + at + V-ing'
        },
        {
            id: 22, type: 'dependent', tricky: false, category: 'interested in',
            context: 'Рекрутер пише тобі в LinkedIn.',
            sentence: 'Are you interested ___ joining our team?',
            translation: 'Вам цікаво приєднатися до нашої команди?',
            options: ['on', 'in', 'at', 'for'], correct: 1, tenseName: 'interested in',
            explanation: 'Цікавитися чимось → interested in (+ іменник або V-ing).', visualHint: 'interested + in'
        },
        {
            id: 23, type: 'dependent', tricky: true, category: 'explain to',
            context: 'Просиш тімліда розібрати складну частину архітектури.',
            sentence: 'Could you explain ___ me how this service works?',
            translation: 'Можеш пояснити мені, як працює цей сервіс?',
            options: [NONE, 'to', 'for', 'at'], correct: 1, tenseName: 'explain to sb',
            explanation: 'Explain sth TO sb. «Explain me» — дуже поширена помилка (на відміну від tell me / show me).', visualHint: 'explain + to + кому'
        },
        {
            id: 24, type: 'dependent', tricky: false, category: 'wait for',
            context: 'Колега питає, чому ти ще не почав тестування.',
            sentence: 'I\'m waiting ___ the build to finish.',
            translation: 'Я чекаю, поки завершиться збірка.',
            options: ['for', 'to', 'at', NONE], correct: 0, tenseName: 'wait for',
            explanation: 'Чекати когось / чогось → wait for. Без прийменника не можна: «wait the build» ✗.', visualHint: 'wait + for'
        }
    ];

    // -------------------------------------------------------------
    // 4. WRITE IT YOURSELF: type the phrase with the right preposition (or none)
    // -------------------------------------------------------------
    const WRITE_TASKS = [
        {
            id: 'w1', category: 'on + день',
            context: 'Повідомляєш команді про дату демо.',
            sentence: 'The demo is ___.', verb: 'Friday',
            translation: 'Демо в п\'ятницю.',
            answers: ['on Friday'],
            hint: 'День тижня — on.',
            explanation: 'Один конкретний день → on Friday.'
        },
        {
            id: 'w2', category: 'since + момент',
            context: 'Розповідаєш, з якого року живеш у Києві.',
            sentence: 'I\'ve lived in Kyiv ___.', verb: '2019',
            translation: 'Я живу в Києві з 2019 року.',
            answers: ['since 2019'],
            hint: 'Present Perfect + точка початку.',
            explanation: 'З якого моменту → since 2019.'
        },
        {
            id: 'w3', category: 'for + період',
            context: 'Розповідаєш, скільки вчиш англійську.',
            sentence: 'I\'ve been learning English ___.', verb: 'five years',
            translation: 'Я вчу англійську вже п\'ять років.',
            answers: ['for five years', 'for 5 years'],
            hint: 'Скільки триває?',
            explanation: 'Тривалість → for five years.'
        },
        {
            id: 'w4', category: 'at + точка',
            context: 'Домовляєшся про зустріч біля входу в ТРЦ.',
            sentence: 'Let\'s meet ___ at seven.', verb: 'the entrance',
            translation: 'Зустріньмося біля входу о сьомій.',
            answers: ['at the entrance'],
            hint: 'Точка зустрічі.',
            explanation: 'Вхід — точка → at the entrance.'
        },
        {
            id: 'w5', category: 'arrive at',
            context: 'Розповідаєш, коли прилетіли.',
            sentence: 'We arrived ___ at 3 AM.', verb: 'the airport',
            translation: 'Ми прибули в аеропорт о третій ночі.',
            answers: ['at the airport'],
            hint: 'Arrive — без to. Будівля / пункт → ?',
            explanation: 'Аеропорт — пункт → arrive at the airport.'
        },
        {
            id: 'w6', category: 'afraid of',
            context: 'Друг розповідає про свою фобію.',
            sentence: 'She\'s afraid ___.', verb: 'spiders',
            translation: 'Вона боїться павуків.',
            answers: ['of spiders'],
            hint: 'Боятися ЧОГОСЬ → afraid …',
            explanation: 'afraid + of: afraid of spiders.'
        },
        {
            id: 'w7', category: 'depend on',
            context: 'Друзі питають, чи поїдете за місто.',
            sentence: 'It depends ___.', verb: 'the weather',
            translation: 'Це залежить від погоди.',
            answers: ['on the weather'],
            hint: 'Не from!',
            explanation: 'Залежати від → depend on the weather.'
        },
        {
            id: 'w8', category: 'listen to',
            context: 'Відповідаєш, що робиш у дорозі.',
            sentence: 'I\'m listening ___.', verb: 'a podcast',
            translation: 'Я слухаю подкаст.',
            answers: ['to a podcast'],
            hint: 'Слухати ЩОСЬ → listen …',
            explanation: 'listen + to: listening to a podcast.'
        },
        {
            id: 'w9', category: 'explain to',
            context: 'Просиш колегу допомогти з новим інструментом.',
            sentence: 'Can you explain ___ how it works?', verb: 'me',
            translation: 'Можеш пояснити мені, як це працює?',
            answers: ['to me'],
            hint: 'Explain sth … sb.',
            explanation: 'Explain to me (а не explain me).'
        },
        {
            id: 'w10', category: 'discuss (без прийменника)',
            context: 'Плануєте зустріч з фінансовим відділом.',
            sentence: 'We need to discuss ___ next week.', verb: 'the budget',
            translation: 'Нам треба обговорити бюджет наступного тижня.',
            answers: ['the budget'],
            hint: 'Чи потрібен прийменник після discuss?',
            explanation: 'Discuss — без прийменника: discuss the budget.'
        },
        {
            id: 'w11', category: 'by (дедлайн)',
            context: 'HR нагадує про таймшити.',
            sentence: 'Please submit your timesheet ___.', verb: 'Friday — не пізніше',
            translation: 'Будь ласка, здайте таймшит до п\'ятниці.',
            answers: ['by Friday'],
            hint: 'Дедлайн — by чи until?',
            explanation: 'Не пізніше ніж → by Friday.'
        },
        {
            id: 'w12', category: 'in the picture',
            context: 'Розглядаєте стару картину в музеї.',
            sentence: 'Look at the man ___!', verb: 'the picture',
            translation: 'Подивись на чоловіка на картині!',
            answers: ['in the picture'],
            hint: '«На картині» англійською — всередині зображення.',
            explanation: 'Зображення → in the picture / in the photo.'
        },
        {
            id: 'w13', category: 'on foot',
            context: 'Розповідаєш, як добираєшся на роботу.',
            sentence: 'I usually get to work ___.', verb: 'foot',
            translation: 'Зазвичай я ходжу на роботу пішки.',
            answers: ['on foot'],
            hint: 'Пішки — виняток серед by bus / by car.',
            explanation: 'Пішки → on foot (а не by foot).'
        },
        {
            id: 'w14', category: 'responsible for',
            context: 'Розподіляєте обов\'язки в команді.',
            sentence: 'Who is responsible ___?', verb: 'testing',
            translation: 'Хто відповідає за тестування?',
            answers: ['for testing'],
            hint: 'Відповідати ЗА щось → responsible …',
            explanation: 'responsible + for: responsible for testing.'
        },
        {
            id: 'w15', category: 'thanks for',
            context: 'Дякуєш колезі, що підмінив тебе.',
            sentence: 'Thanks ___!', verb: 'your help',
            translation: 'Дякую за допомогу!',
            answers: ['for your help'],
            hint: 'Дякувати ЗА щось.',
            explanation: 'Thanks + for: Thanks for your help!'
        },
        {
            id: 'w16', category: 'in = через',
            context: 'Виходиш на перерву.',
            sentence: 'I\'ll be back ___.', verb: 'ten minutes — через',
            translation: 'Повернуся через десять хвилин.',
            answers: ['in ten minutes', 'in 10 minutes'],
            hint: '«Через» про майбутнє — не after!',
            explanation: 'Через проміжок часу → in ten minutes. «After ten minutes» звучить як розповідь про минуле.'
        }
    ];

    EP.registerTopic({
        id: 'prepositions',
        title: 'Prepositions',
        brand: { main: 'Prepositions', accent: 'in · on · at' },
        subtitle: 'Час, місце й прийменники, які не перекладаються дослівно',
        footerTip: 'Порада: не перекладай прийменник з української. Вчи <b>парами</b>: depend <b>on</b>, married <b>to</b>, good <b>at</b> — і «від точки до періоду»: <b>at</b> → <b>on</b> → <b>in</b>.',
        modules: ['overview', 'versus', 'trainer', 'write'],

        overview: {
            tabLabel: '🧭 Карта',
            intro: {
                label: '💡 Від точки до великого простору: at → on → in',
                visual: [TIME_BOXES, PLACE_BOXES],
                html: [
                    'Для часу й місця логіка однакова: <b>at</b> — точка, <b>on</b> — день або поверхня, <b>in</b> — довший період або простір з межами.',
                    '<p class="text-sm text-slate-500 dark:text-slate-400">А прийменники після дієслів і прикметників (<i>depend on, good at</i>) вчимо парами — дослівний переклад тут найчастіше підводить.</p>'
                ]
            },
            columns: [
                { id: 'time', label: 'Час', hint: 'at / on / in, for / since, by / until', tone: 'emerald' },
                { id: 'place', label: 'Місце', hint: 'at — точка, on — поверхня, in — всередині', tone: 'violet' },
                { id: 'movement', label: 'Рух і транспорт', hint: 'to, arrive in / at, by bus, on foot', tone: 'sky' },
                { id: 'dependent', label: 'Після слів', hint: 'depend on, good at, married to', tone: 'amber' }
            ],
            items: ITEMS
        },

        versus: {
            tabLabel: '⚔️ Битва',
            title: '⚔️ Битва прийменників: де найчастіше помиляються',
            description: 'Обери пару і подивись, яке питання ставить собі носій мови.',
            pairs: VERSUS_PAIRS
        },

        trainer: {
            tabLabel: '🎯 Тренажер',
            filters: [
                { id: 'time', label: 'Час', match: { type: 'time' } },
                { id: 'place', label: 'Місце й транспорт', match: { type: 'place' } },
                { id: 'dependent', label: 'Після дієслів і прикметників', match: { type: 'dependent' } },
                { id: 'tricky', label: '🔥 Складні випадки', match: { tricky: true } }
            ],
            questions: QUESTIONS_DB
        },

        write: {
            tabLabel: '✍️ Написати',
            intro: {
                label: '✍️ Тут ти вирішуєш сам, який прийменник потрібен',
                html: [
                    'Впиши слово з дужок разом із правильним прийменником — або без нього, якщо прийменник не потрібен.',
                    'Наприклад: <i>(Friday)</i> → <b>on Friday</b>, після <i>discuss</i> <i>(the plan)</i> → <b>the plan</b>.'
                ]
            },
            tasks: WRITE_TASKS
        }
    });
})();
