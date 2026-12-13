/**
 * Topic: Perfect & Perfect Continuous.
 *
 * This file holds CONTENT ONLY. Rendering logic lives in assets/js/modules/*.
 * To add a topic: copy this file, change the data and add an entry to data/topics.js.
 *
 * HTML fields (exampleEn, leftExample, rightExample, intro.html, formulas[].*)
 * are inserted as markup; every other field is rendered as plain text.
 */
(function () {
    // Memory pictures (rendered by assets/js/core/visuals.js).
    const tl = (title, marks, caption) => ({ type: 'timeline', title, marks, caption });
    const tr = (title, fromLabel, from, toLabel, to, caption) => ({ type: 'transform', title, fromLabel, from, toLabel, to, caption });
    /** A word of a transform: same `k` in both sentences = the same word moving. */
    const T = (t, k, hl) => ({ t, k: k || t, hl: !!hl });
    const at = (scale, active, caption) => Object.assign({}, scale, { active }, caption ? { caption } : {});

    // -------------------------------------------------------------
    // 1. TENSE MAP DATA (6 TENSES)
    // -------------------------------------------------------------
    const TENSES_DATA = [
        {
            id: 'present_perfect',
            name: 'Present Perfect',
            shortTime: 'Теперішнє',
            category: 'perfect', // result
            badgeText: 'Результат на ЗАРАЗ',
            essence: 'Дія відбулася в минулому (не важливо коли саме), але її результат або досвід важливий просто ЗАРАЗ.',
            nuance: 'Ми не називаємо точний час у минулому (не кажемо "вчора" чи "о 5-й"). Нам важливий сам факт: "Ось, подивись, це вже зроблено!" або "У мене є такий життєвий досвід".',
            formula: 'have / has + V3 (або -ed)',
            markers: ['already', 'yet', 'just', 'ever / never', 'recently', 'so far', 'today / this week'],
            scenarioTag: 'Видимий результат зараз',
            exampleEn: 'I <span class="text-emerald-400 underline decoration-2 underline-offset-4">have lost</span> my keys, so I can’t open the door.',
            exampleUa: 'Я загубив ключі, тому (зараз) не можу відчинити двері.',
            exampleWhy: 'Неважливо, коли саме випали ключі. Важливо, що зараз я стою під дверима без них — це прямий наслідок у теперішньому.',
            steps: ['Дія відбулась', 'Місток до ЗАРАЗ', 'Результат є зараз'],
            timeline: {
                type: 'point_bridge',
                startX: 230,
                anchorX: 400,
                startLabel: 'Колись у минулому',
                anchorLabel: 'Результат є ЗАРАЗ!',
                subNote: 'Точний час неважливий — важливий підсумок'
            }
        },
        {
            id: 'past_perfect',
            name: 'Past Perfect',
            shortTime: 'Минуле',
            category: 'perfect',
            badgeText: '«Передминуле» (Дія №1)',
            essence: 'Дія завершилася ДО іншої події або моменту в минулому.',
            nuance: 'Це «минуле в минулому». Коли ти розповідаєш історію в Past Simple і хочеш зробити крок назад, щоб показати: «А ще ДО цього вже сталося ось що».',
            formula: 'had + V3 (або -ed)',
            markers: ['by the time', 'before', 'after', 'already (до моменту)', 'when (коли прийшов — вже...)'],
            scenarioTag: 'Послідовність у минулому',
            exampleEn: 'When we arrived at the cinema, the movie <span class="text-emerald-400 underline decoration-2 underline-offset-4">had already started</span>.',
            exampleUa: 'Коли ми приїхали в кінотеатр, фільм уже почався.',
            exampleWhy: 'Є дві події в минулому: 1) фільм почався (раніше — Past Perfect), 2) ми приїхали (пізніше — Past Simple).',
            steps: ['Дія №1 відбулась', 'Місток до дії №2', 'Результат на момент у минулому'],
            timeline: {
                type: 'past_sequence',
                startX: 130,
                anchorX: 280,
                startLabel: '1. Фільм почався',
                anchorLabel: '2. Ми приїхали',
                subNote: 'Обидві події в минулому, але перша була раніше'
            }
        },
        {
            id: 'future_perfect',
            name: 'Future Perfect',
            shortTime: 'Майбутнє',
            category: 'perfect',
            badgeText: 'Результат до ДЕДЛАЙНУ',
            essence: 'Дія вже буде повністю завершена до певного моменту або дедлайну в майбутньому.',
            nuance: 'Уяви, що ти переносишся в майбутнє, озираєшся назад і кажеш: «На цей момент робота вже буде готова». Майже завжди є слово "by" (до такого-то часу).',
            formula: 'will have + V3 (або -ed)',
            markers: ['by tomorrow', 'by 5 PM', 'by the time', 'by next year', 'before'],
            scenarioTag: 'Робочий дедлайн',
            exampleEn: 'Don’t worry, I <span class="text-emerald-400 underline decoration-2 underline-offset-4">will have finished</span> the report by 6 PM.',
            exampleUa: 'Не хвилюйся, я вже закінчу звіт до 18:00.',
            exampleWhy: '18:00 — це майбутній дедлайн. На цей час звіт уже лежатиме готовим (завершений результат у майбутньому).',
            steps: ['Дія відбудеться', 'Місток до дедлайну', 'Результат до дедлайну'],
            timeline: {
                type: 'future_deadline',
                startX: 460,
                anchorX: 660,
                startLabel: 'Зроблю до...',
                anchorLabel: 'Дедлайн (6 PM)',
                subNote: 'До цієї точки в майбутньому дія вже завершиться'
            }
        },
        {
            id: 'present_perfect_cont',
            name: 'Present Perfect Continuous',
            shortTime: 'Теперішнє',
            category: 'continuous',
            badgeText: 'Триває ДО ЗАРАЗ',
            essence: 'Дія почалася в минулому, тривала весь цей час і все ще триває ЗАРАЗ (або щойно зупинилася з видимим слідом).',
            nuance: 'Головне питання цього часу — «Як довго?» (How long?). Нам важливий не сухий підсумок, а сам процес і час, витрачений на нього.',
            formula: 'have / has + been + V-ing',
            markers: ['for (протягом)', 'since (з якогось часу)', 'all day / all morning', 'how long...?'],
            scenarioTag: 'Тривалий процес досі',
            exampleEn: 'It <span class="text-amber-400 underline decoration-2 underline-offset-4">has been raining</span> since morning, and the streets are wet.',
            exampleUa: 'Дощ іде з самого ранку, і вулиці мокрі.',
            exampleWhy: 'Дощ почався вранці (минуле) і йде досі (зараз). Акцент на тривалості процесу (since morning).',
            steps: ['Процес стартував', 'Триває без перерви', 'Досі триває зараз'],
            timeline: {
                type: 'duration_to_now',
                startX: 160,
                anchorX: 400,
                startLabel: 'Почалося вранці',
                anchorLabel: 'Триває ЗАРАЗ ▶',
                subNote: 'Безперервна лінія процесу від минулого до цієї секунди'
            }
        },
        {
            id: 'past_perfect_cont',
            name: 'Past Perfect Continuous',
            shortTime: 'Минуле',
            category: 'continuous',
            badgeText: 'Тривало ДО події в минулому',
            essence: 'Дія тривала певний час у минулому ДО того, як сталася інша минула подія.',
            nuance: 'Це як Present Perfect Continuous, тільки зсунутий у минуле. Пояснює, чому в минулому хтось був втомлений, злий чи брудний, бо перед цим він довго щось робив.',
            formula: 'had + been + V-ing',
            markers: ['for ... before', 'for ... when', 'all day before', 'since ... when'],
            scenarioTag: 'Причина стану в минулому',
            exampleEn: 'He was exhausted because he <span class="text-amber-400 underline decoration-2 underline-offset-4">had been driving</span> for 8 hours.',
            exampleUa: 'Він був виснажений, бо був за кермом (їхав) 8 годин поспіль.',
            exampleWhy: 'У минулому він був втомлений (якір). Чому? Бо ДО цього моменту тривав процес водіння протягом 8 годин.',
            steps: ['Процес стартував', 'Тривав без перерви', 'Тривав до моменту в минулому'],
            timeline: {
                type: 'duration_to_past',
                startX: 90,
                anchorX: 290,
                startLabel: 'Почав їхати',
                anchorLabel: 'Зупинився (втомлений)',
                subNote: '8 годин процесу в минулому до моменту зупинки'
            }
        },
        {
            id: 'future_perfect_cont',
            name: 'Future Perfect Continuous',
            shortTime: 'Майбутнє',
            category: 'continuous',
            badgeText: 'Стаж / тривалість ДО майбутньої дати',
            essence: 'Показує, як довго триватиме дія до певного моменту в майбутньому (часто про стаж, річниці, очікування).',
            nuance: 'Використовується рідше за інші, але ідеальний, коли хочеш похвалитися стажем на майбутню дату: «Наступного місяця буде рівно 5 років, як я тут працюю».',
            formula: 'will have + been + V-ing',
            markers: ['by next year ... for', 'by the time ... for', 'for 10 years by...'],
            scenarioTag: 'Річниця або стаж у майбутньому',
            exampleEn: 'By next month, I <span class="text-amber-400 underline decoration-2 underline-offset-4">will have been living</span> in Kyiv for 5 years.',
            exampleUa: 'Наступного місяця виповниться 5 років, як я живу в Києві.',
            exampleWhy: 'Є майбутня точка відліку (наступний місяць) і тривалість процесу до неї (5 років проживання).',
            steps: ['Процес стартував', 'Триватиме без перерви', 'Триватиме до моменту в майбутньому'],
            timeline: {
                type: 'duration_to_future',
                startX: 220,
                anchorX: 650,
                startLabel: 'Переїхав 5 років тому',
                anchorLabel: 'Наступний місяць (5 років)',
                subNote: 'Процес тягнеться крізь теперішнє аж до майбутньої дати'
            }
        }
    ];

    // -------------------------------------------------------------
    // 2. VERSUS TAB DATA (SIDE-BY-SIDE PAIRS)
    // -------------------------------------------------------------
    const VERSUS_PAIRS = [
        {
            id: 'ps_vs_pp',
            visual: tl('Закрито чи місток у зараз?', [{ kind: 'point', at: 22, tag: 'Past Simple', label: 'watched it last night — закрита історія', tone: 'sky' }, { kind: 'arrow', from: 22, to: 50, tag: 'Present Perfect', label: 'have watched it — результат важливий зараз', tone: 'emerald' }], 'Стрілка до «зараз» — це Perfect.'),
            title: 'Past Simple vs Present Perfect',
            subtitle: 'Закритий факт у минулому чи живий результат зараз?',
            leftName: 'Past Simple',
            leftTag: 'Минуле відрізане від зараз',
            leftRule: 'Дія сталася в минулому і там залишилася. Часто є точний час: yesterday, in 2020, 2 hours ago, when I was a kid.',
            leftExample: 'I <mark class="bg-sky-200 dark:bg-sky-900/80 dark:text-sky-200 px-1 rounded">watched</mark> that movie <b>last night</b>.',
            leftUa: 'Я подивився цей фільм минулої ночі. (Просто звіт про вчорашній вечір).',
            rightName: 'Present Perfect',
            rightTag: 'Місток у теперішнє',
            rightRule: 'Час не вказаний, бо важливий теперішній результат, новина або твій досвід станом на зараз.',
            rightExample: 'I <mark class="bg-emerald-200 dark:bg-emerald-900/80 dark:text-emerald-200 px-1 rounded">have already watched</mark> that movie, so let’s pick another one.',
            rightUa: 'Я вже бачив цей фільм, тож давай оберемо інший. (Наслідок для вибору прямо зараз).',
            lifehack: 'Задай питання «КОЛИ?». Якщо в реченні є відповідь «коли» (вчора, о 10-й, у 2019) — 100% бери Past Simple. Якщо важливо «ЩО МАЄМО ЗАРАЗ?» — бери Present Perfect.'
        },
        {
            id: 'pp_vs_ppc',
            visual: tl('Результат чи процес?', [{ kind: 'point', at: 40, tag: 'Present Perfect', label: "I've written 3 tests — результат, кількість", tone: 'emerald' }, { kind: 'span', from: 12, to: 50, tag: 'Present Perfect Continuous', label: "I've been writing tests — процес до зараз", tone: 'violet' }]),
            title: 'Present Perfect vs Present Perfect Continuous',
            subtitle: 'Кількість і фінал чи тривалість процесу?',
            leftName: 'Present Perfect',
            leftTag: 'Скільки? / Вже готово!',
            leftRule: 'Фокус на завершеності або кількості (скільки сторінок, скільки чашок кави, скільки разів).',
            leftExample: 'I <mark class="bg-emerald-200 dark:bg-emerald-900/80 dark:text-emerald-200 px-1 rounded">have written</mark> <b>5 emails</b> today.',
            leftUa: 'Я написав 5 листів сьогодні. (Є конкретний підсумок — 5 штук).',
            rightName: 'Present Perfect Continuous',
            rightTag: 'Як довго? / У процесі',
            rightRule: 'Фокус на тому, скільки часу ти витрачаєш на процес (for 2 hours, since morning). Дія часто ще не закінчена.',
            rightExample: 'I <mark class="bg-amber-200 dark:bg-amber-900/80 dark:text-amber-200 px-1 rounded">have been writing</mark> emails <b>all morning</b>.',
            rightUa: 'Я пишу листи весь ранок. (Акцент на втомі та тривалості процесу).',
            lifehack: 'Перевір питаннями: «Скільки зроблено?» → Perfect. «Як довго це тягнеться?» → Perfect Continuous. (Пам’ятай: дієслова стану типу know, love, have не ставляться в Continuous!)'
        },
        {
            id: 'ps_vs_pastp',
            visual: tl('Хто був раніше?', [{ kind: 'point', at: 14, tag: 'Past Perfect', label: 'had already left — ще раніше', tone: 'violet' }, { kind: 'point', at: 32, tag: 'Past Simple', label: 'I arrived — точка відліку', tone: 'sky' }], 'Past Perfect — крок назад від іншої події в минулому.'),
            title: 'Past Simple vs Past Perfect',
            subtitle: 'Хронологія по порядку чи стрибок ще глибше в минуле?',
            leftName: 'Past Simple',
            leftTag: 'Дії йдуть одна за одною',
            leftRule: 'Коли ти розповідаєш події у тому порядку, як вони відбувалися: прийшов → побачив → переміг.',
            leftExample: 'I <mark class="bg-sky-200 dark:bg-sky-900/80 dark:text-sky-200 px-1 rounded">came</mark> home and <mark class="bg-sky-200 dark:bg-sky-900/80 dark:text-sky-200 px-1 rounded">cooked</mark> dinner.',
            leftUa: 'Я прийшов додому і приготував вечерю. (Спочатку прийшов, потім готував).',
            rightName: 'Past Perfect',
            rightTag: 'Сталося ЩЕ ДО того',
            rightRule: 'Коли ти прийшов додому, а вечеря вже чекала на столі, бо хтось приготував її раніше.',
            rightExample: 'When I came home, my wife <mark class="bg-emerald-200 dark:bg-emerald-900/80 dark:text-emerald-200 px-1 rounded">had already cooked</mark> dinner.',
            rightUa: 'Коли я прийшов додому, дружина вже приготувала вечерю. (Вона це зробила ДО мого приходу).',
            lifehack: 'Past Perfect ніколи не існує у вакуумі. Йому потрібна «опорна точка» в минулому (Past Simple), щоб показати: «А ось це сталося ще раніше за ту точку».'
        },
        {
            id: 'pc_vs_ppc',
            visual: tl('У момент чи до моменту?', [{ kind: 'span', from: 22, to: 38, tag: 'Past Continuous', label: 'was working — саме тоді', tone: 'amber' }, { kind: 'span', from: 4, to: 30, tag: 'Past Perfect Continuous', label: 'had been working for 3 hours — до моменту', tone: 'violet' }, { kind: 'point', at: 30, tag: 'Past Simple', label: 'when he came', tone: 'rose' }]),
            title: 'Past Continuous vs Past Perfect Continuous',
            subtitle: 'Просто процес у момент чи тривалість ДО моменту?',
            leftName: 'Past Continuous',
            leftTag: 'Кадр у конкретну секунду',
            leftRule: 'Показує, що відбувалося в конкретний момент у минулому (о 5-й вечора, або коли задзвонив телефон). Не вказує, як довго.',
            leftExample: 'When you called, I <mark class="bg-sky-200 dark:bg-sky-900/80 dark:text-sky-200 px-1 rounded">was waiting</mark> for the bus.',
            leftUa: 'Коли ти подзвонив, я чекав на автобус. (Просто факт процесу в момент дзвінка).',
            rightName: 'Past Perfect Continuous',
            rightTag: 'Накопичений час ДО моменту',
            rightRule: 'Обов’язково вказує, СКІЛЬКИ ЧАСУ тривала дія до того моменту в минулому.',
            rightExample: 'When the bus finally arrived, I <mark class="bg-amber-200 dark:bg-amber-900/80 dark:text-amber-200 px-1 rounded">had been waiting</mark> <b>for 40 minutes</b>.',
            rightUa: 'Коли автобус нарешті приїхав, я чекав на нього вже 40 хвилин.',
            lifehack: 'Бачиш у минулому вказівку тривалості (for 40 minutes, since 2 PM) перед іншою подією? Змінюй Past Continuous на Past Perfect Continuous!'
        },
        {
            id: 'fs_vs_fp',
            visual: tl('Колись тоді чи до дедлайну?', [{ kind: 'point', at: 76, tag: 'Future Simple', label: 'will finish — колись тоді', tone: 'sky' }, { kind: 'arrow', from: 50, to: 72, tag: 'Future Perfect', label: 'will have finished — встигну до', tone: 'emerald' }, { kind: 'point', at: 78, label: 'by Friday', tone: 'rose' }]),
            title: 'Future Simple vs Future Perfect',
            subtitle: 'Просто зроблю в майбутньому чи матиму готовий результат до години Х?',
            leftName: 'Future Simple',
            leftTag: 'Звичайна дія / обіцянка',
            leftRule: 'Ти просто кажеш, що зробиш щось у майбутньому (завтра, ввечері, о 5-й).',
            leftExample: 'I <mark class="bg-sky-200 dark:bg-sky-900/80 dark:text-sky-200 px-1 rounded">will clean</mark> the apartment <b>tomorrow</b>.',
            leftUa: 'Я приберу квартиру завтра. (Процес відбудеться завтра).',
            rightName: 'Future Perfect',
            rightTag: 'Вже буде зроблено ДО...',
            rightRule: 'До приходу гостей (до дедлайну) квартира вже блищатиме. Ключове слово — BY (до).',
            rightExample: 'I <mark class="bg-emerald-200 dark:bg-emerald-900/80 dark:text-emerald-200 px-1 rounded">will have cleaned</mark> the apartment <b>by the time</b> guests arrive.',
            rightUa: 'Я вже приберу квартиру до того часу, як прийдуть гості.',
            lifehack: 'Прийменник «BY» (by Friday, by 8 PM, by the time...) у контексті майбутнього — це майже гарантований сигнал для Future Perfect.'
        }
    ];

    // -------------------------------------------------------------
    // 3. TRAINER QUESTIONS (24 REAL-LIFE SITUATIONS)
    // -------------------------------------------------------------
    const QUESTIONS_DB = [
        {
            id: 1,
            type: 'perfect',
            tricky: true,
            category: 'Present Perfect vs Past Simple',
            context: 'Ти заходиш на кухню і бачиш свіжу каву. Друг посміхається і каже:',
            sentence: 'Look! I ___ fresh coffee for us.',
            translation: 'Поглянь! Я щойно зварив свіжу каву для нас.',
            options: ['have just made', 'just made', 'have been making', 'had made'],
            correct: 0,
            tenseName: 'Present Perfect',
            explanation: 'Є видимий результат прямо зараз (ось стоїть гаряча кава) і слово-маркер "just". Нам важливий результат у теперішньому, а не точний час у минулому.',
            visualHint: '[Зварив] ────▶ [Гаряча кава є ЗАРАЗ]'
        },
        {
            id: 2,
            type: 'continuous',
            tricky: true,
            category: 'Present Perfect Continuous',
            context: 'Ти чекаєш друга біля метро. На годиннику 18:45, а домовлялися на 18:00.',
            sentence: 'Where are you?! I ___ for you for 45 minutes!',
            translation: 'Де ти?! Я чекаю на тебе вже 45 хвилин!',
            options: ['am waiting', 'have been waiting', 'have waited', 'waited'],
            correct: 1,
            tenseName: 'Present Perfect Continuous',
            explanation: 'Дія почалася 45 хвилин тому і триває прямо зараз ("for 45 minutes"). "Am waiting" не підходить, бо в англійській для тривалості до моменту "зараз" потрібен саме Perfect Continuous.',
            visualHint: '[18:00 старт] ══════════▶ [18:45 все ще чекаю]'
        },
        {
            id: 3,
            type: 'perfect',
            tricky: true,
            category: 'Past Perfect vs Past Simple',
            context: 'Ти прибіг на вокзал, але поїзд уже поїхав 5 хвилин тому.',
            sentence: 'When I got to the station, the train ___.',
            translation: 'Коли я дістався вокзалу, поїзд уже пішов.',
            options: ['already left', 'has already left', 'had already left', 'was leaving'],
            correct: 2,
            tenseName: 'Past Perfect',
            explanation: 'Обидві події в минулому, але поїзд пішов ЩЕ ДО того, як ти прибіг ("got" — Past Simple). Для "передминулої" дії використовуємо had + V3.',
            visualHint: '[1. Поїзд пішов (had left)] ──▶ [2. Ти прибіг (got)]'
        },
        {
            id: 4,
            type: 'perfect',
            tricky: true,
            category: 'Past Simple vs Present Perfect',
            context: 'Колега питає, чи бачив ти новий фільм. Ти дивився його минулої суботи.',
            sentence: 'Yes, I ___ it last Saturday with my friends.',
            translation: 'Так, я дивився його минулої суботи з друзями.',
            options: ['have seen', 'saw', 'had seen', 'have been seeing'],
            correct: 1,
            tenseName: 'Past Simple',
            explanation: 'Пастка! Тут є чіткий маркер закритого минулого — "last Saturday". Як тільки з’являється точний час у минулому, Present Perfect заборонений — ставимо Past Simple.',
            visualHint: '[Минула субота — закрита точка] ✕ (немає зв’язку з зараз)'
        },
        {
            id: 5,
            type: 'continuous',
            tricky: true,
            category: 'Present Perfect vs Present Perfect Continuous',
            context: 'Ти готуєшся до іспиту і хочеш похвалитися кількістю прочитаного.',
            sentence: 'I ___ 30 pages of this book today.',
            translation: 'Я прочитав 30 сторінок цієї книги сьогодні.',
            options: ['have been reading', 'have read', 'had read', 'am reading'],
            correct: 1,
            tenseName: 'Present Perfect',
            explanation: 'Тут акцент на КІЛЬКОСТІ та готовому результаті ("30 pages"), а не на тому, скільки годин ти сидів над книгою. Питання «Скільки?» → Present Perfect.',
            visualHint: '[Процес] ────▶ [Підсумок: 30 сторінок готово]'
        },
        {
            id: 6,
            type: 'perfect',
            tricky: false,
            category: 'Future Perfect',
            context: 'Менеджер питає, чи встигнеш ти підготувати презентацію до завтрашнього ранку.',
            sentence: 'Don’t worry, I ___ the presentation by 9 AM tomorrow.',
            translation: 'Не хвилюйся, я вже закінчу презентацію до 9 ранку завтра.',
            options: ['will finish', 'will have finished', 'have finished', 'will be finishing'],
            correct: 1,
            tenseName: 'Future Perfect',
            explanation: 'Слово-маркер "by 9 AM tomorrow" (до 9 ранку) вказує на майбутній дедлайн, на момент якого дія вже буде завершена.',
            visualHint: '[Робота] ────▶ [Дедлайн 9:00 завтра: ВЖЕ ГОТОВО]'
        },
        {
            id: 7,
            type: 'continuous',
            tricky: true,
            category: 'Past Perfect Continuous',
            context: 'Вчора ти побачив друга: він був увесь у фарбі та дуже втомлений.',
            sentence: 'His hands were dirty because he ___ his bike all afternoon.',
            translation: 'Його руки були брудними, бо він ремонтував свій велосипед весь день.',
            options: ['repaired', 'was repairing', 'had been repairing', 'has been repairing'],
            correct: 2,
            tenseName: 'Past Perfect Continuous',
            explanation: 'У минулому був видимий наслідок (руки були брудними — Past Simple), а ДО цього моменту тривав довгий процес ("all afternoon").',
            visualHint: '[Ремонтував весь день] ════▶ [Вчора був брудний]'
        },
        {
            id: 8,
            type: 'continuous',
            tricky: true,
            category: 'State Verbs (Дієслова стану)',
            context: 'Ви з найкращим другом знайомі ще зі школи і дружите досі.',
            sentence: 'We ___ each other for over ten years.',
            translation: 'Ми знаємо одне одного вже понад десять років.',
            options: ['have been knowing', 'have known', 'knew', 'had known'],
            correct: 1,
            tenseName: 'Present Perfect',
            explanation: 'Хоча є тривалість "for over ten years", дієслово "know" (знати) — це дієслово стану. Воно НЕ вживається в Continuous, тому беремо Present Perfect!',
            visualHint: '[10 років тому] ────▶ [Знаємо досі (State Verb = без -ing)]'
        },
        {
            id: 9,
            type: 'continuous',
            tricky: false,
            category: 'Future Perfect Continuous',
            context: 'Ти рахуєш свій робочий стаж у компанії на кінець цього року.',
            sentence: 'By December, I ___ at this company for five years.',
            translation: 'До грудня виповниться 5 років, як я працюю в цій компанії.',
            options: ['will work', 'will have worked', 'will have been working', 'have been working'],
            correct: 2,
            tenseName: 'Future Perfect Continuous',
            explanation: 'Є майбутня точка ("By December") + тривалість безперервного процесу до неї ("for five years"). Класичний випадок для Future Perfect Continuous.',
            visualHint: '[5 років тому] ══════════▶ [Грудень (майбутній ювілей)]'
        },
        {
            id: 10,
            type: 'perfect',
            tricky: false,
            category: 'Present Perfect (Досвід)',
            context: 'Ви обговорюєте подорожі, і ти ділишся своїм життєвим досвідом.',
            sentence: 'I ___ to Japan, but I really want to go there one day.',
            translation: 'Я ніколи не був у Японії, але дуже хочу туди колись поїхати.',
            options: ['was never', 'have never been', 'had never been', 'am never'],
            correct: 1,
            tenseName: 'Present Perfect',
            explanation: 'Коли говоримо про життєвий досвід ("ever / never") від народження до сьогоднішнього дня — завжди використовуємо Present Perfect.',
            visualHint: '[Від народження] ────▶ [До СЬОГОДНІ: досвіду немає]'
        },
        {
            id: 11,
            type: 'continuous',
            tricky: false,
            category: 'Present Perfect Continuous',
            context: 'Ти дивишся у вікно: дощ уже перестав, але асфальт мокрий і стоять калюжі.',
            sentence: 'The ground is wet. It ___ recently.',
            translation: 'Земля мокра. Нещодавно йшов дощ.',
            options: ['has been raining', 'rained', 'had rained', 'is raining'],
            correct: 0,
            tenseName: 'Present Perfect Continuous',
            explanation: 'Дія щойно завершилася, але її тривалий процес залишив очевидний фізичний слід прямо зараз (мокра земля).',
            visualHint: '[Йшов дощ] ════▶ [Щойно стих, сліди є ЗАРАЗ]'
        },
        {
            id: 12,
            type: 'perfect',
            tricky: true,
            category: 'Past Perfect vs Past Simple',
            context: 'Ти вийшов з дому, дійшов до машини і зрозумів, що забув гаманець вдома.',
            sentence: 'I realized that I ___ my wallet at home.',
            translation: 'Я зрозумів, що забув свій гаманець вдома.',
            options: ['left', 'have left', 'had left', 'was leaving'],
            correct: 2,
            tenseName: 'Past Perfect',
            explanation: 'Спочатку ти залишив гаманець (Дія №1 — Past Perfect), а вже потім на вулиці ти це усвідомив ("realized" — Дія №2, Past Simple).',
            visualHint: '[1. Залишив гаманець (had left)] ──▶ [2. Зрозумів (realized)]'
        },
        {
            id: 13,
            type: 'continuous',
            tricky: true,
            category: 'Past Continuous vs Past Perfect Continuous',
            context: 'Ти розповідаєш про вчорашній день: почався дощ, а ти до того моменту вже годину бігав у парку.',
            sentence: 'I ___ for an hour when it suddenly started to rain.',
            translation: 'Я бігав уже годину, коли раптом почався дощ.',
            options: ['was running', 'had been running', 'have been running', 'ran'],
            correct: 1,
            tenseName: 'Past Perfect Continuous',
            explanation: 'Якби не було "for an hour", підійшло б "was running". Але оскільки вказано, СКІЛЬКИ ЧАСУ тривав біг до початку дощу, потрібен Past Perfect Continuous.',
            visualHint: '[1 год бігу] ════▶ [Почався дощ у минулому]'
        },
        {
            id: 14,
            type: 'perfect',
            tricky: false,
            category: 'Future Perfect',
            context: 'Друг пропонує заїхати до тебе о 20:00, але ти знаєш, що о 19:30 вже поїдеш у відрядження.',
            sentence: 'By 8 PM tonight, I ___ for Lviv.',
            translation: 'До 8 вечора сьогодні я вже поїду до Львова (мене вже не буде вдома).',
            options: ['will leave', 'will have already left', 'have already left', 'am leaving'],
            correct: 1,
            tenseName: 'Future Perfect',
            explanation: 'О 20:00 дія від’їзду вже буде в минулому щодо цього майбутнього моменту. Слово "By" (до) підказує Future Perfect.',
            visualHint: '[19:30 виїзд] ────▶ [20:00 (By 8 PM): вже в дорозі]'
        },
        {
            id: 15,
            type: 'continuous',
            tricky: false,
            category: 'Present Perfect Continuous',
            context: 'Ти почав вивчати англійську у 2023 році і продовжуєш займатися зараз.',
            sentence: 'She ___ English since 2023.',
            translation: 'Вона вивчає англійську з 2023 року.',
            options: ['is learning', 'has been learning', 'learned', 'had learned'],
            correct: 1,
            tenseName: 'Present Perfect Continuous',
            explanation: 'Маркер "since 2023" показує точку старту в минулому, а процес навчання триває до теперішнього моменту.',
            visualHint: '[2023 старт] ══════════▶ [Вчить ЗАРАЗ]'
        },
        {
            id: 16,
            type: 'perfect',
            tricky: true,
            category: 'Present Perfect (Незавершений період)',
            context: 'Зараз лише 11:00 ранку, а ти вже випив три чашки кави.',
            sentence: 'I ___ three cups of coffee this morning.',
            translation: 'Я випив три чашки кави цього ранку.',
            options: ['drank', 'have drunk', 'had drunk', 'have been drinking'],
            correct: 1,
            tenseName: 'Present Perfect',
            explanation: 'Ранок ("this morning") ще не закінчився, а також є конкретна кількість ("three cups"). Обидва фактори вказують на Present Perfect.',
            visualHint: '[Ранок ще триває] ────▶ [Результат зараз: 3 чашки]'
        },
        {
            id: 17,
            type: 'continuous',
            tricky: true,
            category: 'Past Perfect Continuous',
            context: 'Компанія збанкрутувала минулого року, хоча до того моменту успішно працювала 20 років.',
            sentence: 'Before it closed, the shop ___ in that building for 20 years.',
            translation: 'Перш ніж закритися, магазин працював у тій будівлі 20 років.',
            options: ['operated', 'was operating', 'had been operating', 'has been operating'],
            correct: 2,
            tenseName: 'Past Perfect Continuous',
            explanation: 'Є подія в минулому ("closed") і тривалість процесу до неї ("for 20 years"). Це Past Perfect Continuous.',
            visualHint: '[20 років роботи] ════▶ [Закрився в минулому]'
        },
        {
            id: 18,
            type: 'perfect',
            tricky: false,
            category: 'Present Perfect (Yet)',
            context: 'Мама питає, чи зробив ти домашнє завдання. Ти ще в процесі або не починав.',
            sentence: 'No, I ___ my homework yet.',
            translation: 'Ні, я ще не зробив домашнє завдання.',
            options: ['didn’t finish', 'haven’t finished', 'hadn’t finished', 'don’t finish'],
            correct: 1,
            tenseName: 'Present Perfect',
            explanation: 'Слово "yet" (ще / досі) у запереченнях та питаннях про теперішній стан справ — вірний супутник Present Perfect.',
            visualHint: '[Очікується результат] ────▶ [На ЗАРАЗ ще не готово]'
        },
        {
            id: 19,
            type: 'continuous',
            tricky: false,
            category: 'Future Perfect Continuous',
            context: 'Уявляємо нашу довгу подорож автомобілем: о 15:00 буде рівно 6 годин, як ми в дорозі.',
            sentence: 'At 3 PM, we ___ for six hours straight.',
            translation: 'О 3-й дня ми будемо їхати за кермом уже шість годин поспіль.',
            options: ['will drive', 'will be driving', 'will have been driving', 'have been driving'],
            correct: 2,
            tenseName: 'Future Perfect Continuous',
            explanation: 'О 15:00 (майбутній момент) накопичиться 6 годин безперервного водіння ("for six hours"). Це Future Perfect Continuous.',
            visualHint: '[09:00 старт] ══════════▶ [15:00 (6 годин у дорозі)]'
        },
        {
            id: 20,
            type: 'perfect',
            tricky: true,
            category: 'Past Perfect vs Past Simple',
            context: 'Ти вперше в житті побачив океан під час минулорічної відпустки.',
            sentence: 'I was amazed because I ___ the ocean before.',
            translation: 'Я був вражений, бо ніколи раніше не бачив океану.',
            options: ['never saw', 'have never seen', 'had never seen', 'was never seeing'],
            correct: 2,
            tenseName: 'Past Perfect',
            explanation: 'Ти був вражений у минулому ("was amazed" — Past Simple), а досвіду не було ДО того моменту в минулому ("before"). Тому had never seen.',
            visualHint: '[До відпустки: 0 досвіду (had never seen)] ──▶ [Відпустка: побачив]'
        },
        {
            id: 21,
            type: 'continuous',
            tricky: true,
            category: 'Present Perfect vs Present Perfect Continuous',
            context: 'Друг бачить, що ти весь ранок фарбуєш стіни у вітальні, і питає про прогрес.',
            sentence: 'I ___ the living room all morning, and I’m almost done.',
            translation: 'Я фарбую вітальню весь ранок і вже майже закінчив.',
            options: ['have painted', 'have been painting', 'painted', 'had painted'],
            correct: 1,
            tenseName: 'Present Perfect Continuous',
            explanation: 'Ключове тут — "all morning" і те, що дія ще не до кінця завершена ("almost done"). Фокус на процесі.',
            visualHint: '[Ранок] ══════════▶ [Зараз (майже закінчив)]'
        },
        {
            id: 22,
            type: 'perfect',
            tricky: false,
            category: 'Future Perfect',
            context: 'Ти читаєш великий роман і прикидаєш, коли його дочитаєш.',
            sentence: 'I think I ___ this book by the end of the weekend.',
            translation: 'Думаю, я дочитаю цю книгу до кінця вихідних.',
            options: ['will finish', 'will have finished', 'will be finishing', 'have finished'],
            correct: 1,
            tenseName: 'Future Perfect',
            explanation: 'Є чіткий дедлайн у майбутньому ("by the end of the weekend"), до якого дія буде завершена (книга дочитана).',
            visualHint: '[Читання] ────▶ [Кінець вихідних: книга дочитана]'
        },
        {
            id: 23,
            type: 'continuous',
            tricky: false,
            category: 'Present Perfect Continuous',
            context: 'Твої очі червоні, бо ти довго працював за комп’ютером без перерви.',
            sentence: 'How long ___ at that computer screen?',
            translation: 'Як довго ти вже дивишся в цей екран комп’ютера?',
            options: ['do you look', 'have you been looking', 'did you look', 'had you looked'],
            correct: 1,
            tenseName: 'Present Perfect Continuous',
            explanation: 'Питання "How long...?" (Як довго?) про дію, яка почалася раніше і триває прямо зараз, вимагає Present Perfect Continuous.',
            visualHint: '[Раніше] ══════════▶ [Зараз (питання: How long?)]'
        },
        {
            id: 24,
            type: 'perfect',
            tricky: true,
            category: 'Present Perfect vs Past Simple',
            context: 'Хтось розбив твою улюблену чашку. Ти бачиш уламки на підлозі.',
            sentence: 'Oh no! Who ___ my favorite mug?',
            translation: 'О ні! Хто розбив мою улюблену чашку?',
            options: ['broke', 'has broken', 'had broken', 'was breaking'],
            correct: 1,
            tenseName: 'Present Perfect',
            explanation: 'Хоча в розмовній американській інколи кажуть "Who broke", класичний граматичний вибір при наявності свіжого результату (уламки прямо перед очима без вказівки часу) — Present Perfect ("has broken").',
            visualHint: '[Розбили] ────▶ [Уламки на підлозі ЗАРАЗ]'
        }
    ];

    EP.registerTopic({
        id: 'perfect-tenses',
        title: 'Perfect & Perfect Continuous',
        brand: { main: 'Perfect', accent: 'Master' },
        subtitle: 'Візуальний гід та тренажер часів',
        footerTip: 'Порада: займайся по 5–10 хвилин щодня. Спочатку визначай <b>«якір»</b> (Зараз / Минуле / Майбутнє), а потім — <b>«результат»</b> чи <b>«тривалість»</b>.',
        modules: ['timeline', 'versus', 'trainer'],

        timeline: {
            tabLabel: '🗺️ Візуальна карта',
            mobileLabel: '🗺️ Карта часів',
            intro: {
                label: '💡 Головний секрет усіх Perfect',
                html: [
                    '<strong>Perfect</strong> — це завжди <span class="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 font-semibold">результат на конкретний момент</span> (крапка).',
                    '<strong>Perfect Continuous</strong> — це <span class="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 font-semibold">тривалість процесу ДО цього моменту</span> (лінія).'
                ]
            },
            cheatSheet: {
                buttonLabel: 'Як будуються формули?',
                title: 'Конструктор формул (запам\'ятай 1 раз):',
                formulas: [
                    {
                        tone: 'perfect',
                        title: '1. Група PERFECT (Результат)',
                        description: 'Завжди є допоміжне <b>have</b> (у потрібному часі) + <b>3-тя форма дієслова (V3 / -ed)</b>.',
                        formula: 'have/has | had | will have + <span class="text-emerald-600 dark:text-emerald-400 font-bold">done (V3)</span>'
                    },
                    {
                        tone: 'continuous',
                        title: '2. Група PERFECT CONTINUOUS (Тривалість)',
                        description: 'Беремо формулу Perfect, додаємо незмінне <b>been</b> + дієслово з <b>-ing</b>.',
                        formula: 'have/has | had | will have + <span class="text-amber-600 dark:text-amber-400 font-bold">been doing (-ing)</span>'
                    }
                ]
            },
            selectorLabel: 'Обери час, щоб побачити його на лінії часу:',
            legend: { perfect: 'Результат (Perfect)', continuous: 'Процес/Тривалість (Perfect Cont.)' },
            items: TENSES_DATA
        },

        versus: {
            tabLabel: '⚔️ Битва часів',
            title: '⚔️ Битва часів: де найчастіше виникає плутанина',
            description: 'Обери пару часів, які здаються схожими, і подивись на ключову різницю в мисленні носія мови.',
            pairs: VERSUS_PAIRS
        },

        trainer: {
            tabLabel: '🎯 Тренажер',
            filters: [
                { id: 'perfect', label: 'Тільки Perfect', match: { type: 'perfect' } },
                { id: 'continuous', label: 'Perfect Continuous', match: { type: 'continuous' } },
                { id: 'tricky', label: '🔥 Складні контрасти', match: { tricky: true } }
            ],
            questions: QUESTIONS_DB
        }
    });
})();
