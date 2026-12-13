/**
 * Topic: Conditionals.
 *
 * This file holds CONTENT ONLY. Rendering logic lives in assets/js/modules/*.
 * HTML fields (exampleEn, leftExample, rightExample, intro.html) are inserted as markup;
 * every other field is rendered as plain text.
 */
(function () {
    // Highlight styles (full class names so Tailwind can find them).
    const HL_REAL = 'text-emerald-400 underline decoration-2 underline-offset-4';
    const HL_UNREAL = 'text-violet-300 underline decoration-2 underline-offset-4';
    const MARK_LEFT = 'bg-sky-200 dark:bg-sky-900/80 dark:text-sky-200 px-1 rounded';
    const MARK_RIGHT = 'bg-emerald-200 dark:bg-emerald-900/80 dark:text-emerald-200 px-1 rounded';

    const real = text => `<span class="${HL_REAL}">${text}</span>`;
    const unreal = text => `<span class="${HL_UNREAL}">${text}</span>`;
    const L = text => `<mark class="${MARK_LEFT}">${text}</mark>`;
    const R = text => `<mark class="${MARK_RIGHT}">${text}</mark>`;

    // Memory pictures (rendered by assets/js/core/visuals.js).
    const tl = (title, marks, caption) => ({ type: 'timeline', title, marks, caption });
    const tr = (title, fromLabel, from, toLabel, to, caption) => ({ type: 'transform', title, fromLabel, from, toLabel, to, caption });
    /** A word of a transform: same `k` in both sentences = the same word moving. */
    const T = (t, k, hl) => ({ t, k: k || t, hl: !!hl });
    const at = (scale, active, caption) => Object.assign({}, scale, { active }, caption ? { caption } : {});

    const REALITY = {
        type: 'scale', title: 'Наскільки це реально', from: 'Завжди правда', to: 'Вже не змінити', gradient: 'reality',
        stops: [
            { label: 'Zero', note: 'факт' }, { label: 'First', note: 'реальний шанс' },
            { label: 'Second', note: 'уява про зараз' }, { label: 'Third', note: 'минуле, якого не було' }
        ]
    };
    const MIXED_PAST_NOW = tl('Минуле впливає на зараз', [
        { kind: 'point', at: 18, tag: 'if + Past Perfect', label: 'If I had taken that job…', tone: 'violet' },
        { kind: 'arrow', from: 20, to: 50, tag: 'would + V', label: '…I would live in Berlin now', tone: 'amber' }
    ], 'Умова в минулому (had + V3), результат зараз (would + V).');
    const MIXED_NOW_PAST = tl('Риса характеру вплинула на минуле', [
        { kind: 'span', from: 0, to: 100, tag: 'if + Past Simple', label: 'If I were braver (завжди)…', tone: 'violet' },
        { kind: 'point', at: 24, tag: 'would have + V3', label: '…I would have said yes', tone: 'amber' }
    ]);
    const IF_WHEN = {
        type: 'scale', title: 'Чи точно станеться?', from: 'Може, станеться', to: 'Точно станеться', gradient: 'certainty',
        stops: [{ label: 'if', note: 'якщо' }, { label: 'when', note: 'коли' }]
    };
    const UNLESS = tr('unless = if … not', 'if … not', [T('If', 'if'), T('you'), T("don't", 'not', true), T('hurry,'), T("you'll be late.")],
        'unless', [T('Unless', 'unless', true), T('you'), T('hurry,'), T("you'll be late.")],
        'Unless вже містить заперечення — другого not не треба.');

    // -------------------------------------------------------------
    // 1. OVERVIEW: TYPES OF CONDITIONALS
    // -------------------------------------------------------------
    const TYPES = [
        {
            id: 'zero',
            visual: at(REALITY, ['Zero']),
            column: 'real',
            name: 'Zero Conditional',
            short: 'Факт, правило, звичка',
            flow: [{ label: 'Умова', value: 'завжди' }, { label: 'Результат', value: 'завжди' }],
            formula: [
                { label: 'IF-частина', value: 'if + Present Simple' },
                { label: 'Результат', value: 'Present Simple' }
            ],
            essence: 'Те, що відбувається щоразу, коли виконується умова: закони природи, правила, звички.',
            nuance: 'Тут if майже дорівнює when / whenever. Мова не про конкретний випадок, а про те, як це працює завжди. Обидві частини — у Present Simple.',
            markers: ['if = when / whenever', 'always', 'usually', 'every time'],
            scenarioTag: 'Моє правило',
            exampleEn: `If I ${real('drink')} coffee after 6 PM, I ${real("don't sleep")} well.`,
            exampleUa: 'Якщо я п\'ю каву після 18:00, я погано сплю.',
            exampleWhy: 'Це не про один конкретний вечір, а про те, що трапляється щоразу. Можна сказати «Whenever I drink coffee…» — і зміст не зміниться.'
        },
        {
            id: 'first',
            visual: at(REALITY, ['First']),
            column: 'real',
            name: 'First Conditional',
            short: 'Реальний шанс у майбутньому',
            flow: [{ label: 'Умова', value: 'майбутнє' }, { label: 'Результат', value: 'майбутнє' }],
            formula: [
                { label: 'IF-частина', value: 'if + Present Simple' },
                { label: 'Результат', value: 'will / can / may + V' }
            ],
            essence: 'Реальна, цілком можлива ситуація в майбутньому та її наслідок.',
            nuance: 'Головна пастка: після if НЕ ставимо will, навіть коли йдеться про майбутнє (If it rains, а не If it will rain). У результаті замість will можуть бути can, may, should або наказовий спосіб (If you get lost, call me).',
            markers: ['if / unless', 'when', 'as soon as', 'in case', 'as long as'],
            scenarioTag: 'Реальний план',
            exampleEn: `If you ${real('leave')} now, you${real("'ll catch")} the last train.`,
            exampleUa: 'Якщо вийдеш зараз, встигнеш на останній потяг.',
            exampleWhy: 'Вийти зараз цілком можливо, а результат легко передбачити. Це реальний шанс, а не фантазія.'
        },
        {
            id: 'second',
            visual: at(REALITY, ['Second']),
            column: 'unreal',
            name: 'Second Conditional',
            short: 'Уява про зараз або майбутнє',
            flow: [{ label: 'Умова', value: 'зараз (уявно)' }, { label: 'Результат', value: 'зараз / майбутнє' }],
            formula: [
                { label: 'IF-частина', value: 'if + Past Simple (were)' },
                { label: 'Результат', value: 'would / could / might + V' }
            ],
            essence: 'Уявна або дуже малоймовірна ситуація зараз чи в майбутньому: мрії, фантазії, поради.',
            nuance: 'Past Simple тут НЕ означає минуле — це сигнал «нереально». Для be часто вживають were для всіх осіб, особливо в пораді: If I were you, I would…',
            markers: ['If I were you…', 'would / could / might', 'imagine', 'малоймовірно'],
            scenarioTag: 'Мрія',
            exampleEn: `If I ${unreal('had')} more free time, I ${unreal('would learn')} to play the guitar.`,
            exampleUa: 'Якби в мене було більше вільного часу, я б навчився грати на гітарі.',
            exampleWhy: 'Зараз часу немає. Ми уявляємо інший теперішній стан речей — тому had (форма минулого), хоча мова про зараз.'
        },
        {
            id: 'third',
            visual: at(REALITY, ['Third']),
            column: 'unreal',
            name: 'Third Conditional',
            short: 'Інше минуле, яке вже не змінити',
            flow: [{ label: 'Умова', value: 'минуле (уявно)' }, { label: 'Результат', value: 'минуле' }],
            formula: [
                { label: 'IF-частина', value: 'if + Past Perfect (had + V3)' },
                { label: 'Результат', value: 'would / could / might have + V3' }
            ],
            essence: 'Уявляємо, що минуле пішло інакше. Жаль, критика або полегшення про те, що вже сталося.',
            nuance: 'Обидві частини — про минуле, яке вже не змінити. Часто звучить як жаль: If I had known… — «якби ж я знав…».',
            markers: ['If I had known…', 'would have / could have', 'шкодую', 'але так не сталося'],
            scenarioTag: 'Жаль',
            exampleEn: `If I ${unreal('had left')} earlier, I ${unreal("wouldn't have missed")} the flight.`,
            exampleUa: 'Якби я вийшов раніше, я б не запізнився на рейс.',
            exampleWhy: 'Рейс уже пропущено. Ми уявляємо альтернативне минуле, яке вже неможливе.'
        },
        {
            id: 'mixed_past_present',
            visual: MIXED_PAST_NOW,
            column: 'unreal',
            name: 'Mixed: минуле → зараз',
            short: 'Інше рішення тоді — інше життя зараз',
            flow: [{ label: 'Умова', value: 'минуле' }, { label: 'Результат', value: 'зараз' }],
            formula: [
                { label: 'IF-частина', value: 'if + Past Perfect (had + V3)' },
                { label: 'Результат', value: 'would + V (now)' }
            ],
            essence: 'Інша подія в минулому → інший результат у теперішньому.',
            nuance: 'Умова взята з Third (минуле), а результат — з Second (зараз). Дуже природна форма, коли говориш про життєві рішення. Підказка в результаті — now, today, still.',
            markers: ['now', 'today', 'these days', 'still'],
            scenarioTag: 'Життєве рішення',
            exampleEn: `If I ${unreal('had taken')} that job in Berlin, I ${unreal('would live')} in Germany now.`,
            exampleUa: 'Якби я тоді погодився на ту роботу в Берліні, я б зараз жив у Німеччині.',
            exampleWhy: 'Рішення було в минулому, а його наслідок ми уявляємо в теперішньому — на це вказує now.'
        },
        {
            id: 'mixed_present_past',
            visual: MIXED_NOW_PAST,
            column: 'unreal',
            name: 'Mixed: зараз → минуле',
            short: 'Постійна риса пояснює минулу подію',
            flow: [{ label: 'Умова', value: 'завжди / зараз' }, { label: 'Результат', value: 'минуле' }],
            formula: [
                { label: 'IF-частина', value: 'if + Past Simple (were)' },
                { label: 'Результат', value: 'would have + V3' }
            ],
            essence: 'Те, що правда зараз (характер, вміння, факт), змінило б подію в минулому.',
            nuance: 'Умова — про постійний стан (я не знаю іспанської, він боїться висоти), а результат — про конкретну подію в минулому.',
            markers: ['характер', 'вміння', 'постійний факт', 'yesterday / last week'],
            scenarioTag: 'Риса характеру',
            exampleEn: `If I ${unreal('spoke')} Spanish, I ${unreal('would have understood')} what the waiter said.`,
            exampleUa: 'Якби я знав іспанську, я б зрозумів, що сказав офіціант.',
            exampleWhy: 'Я не знаю іспанської загалом — і зараз, і тоді. Через це вчора в ресторані нічого не зрозумів.'
        }
    ];

    // -------------------------------------------------------------
    // 2. VERSUS PAIRS
    // -------------------------------------------------------------
    const VERSUS_PAIRS = [
        {
            id: 'zero_vs_first',
            visual: at(REALITY, ['Zero', 'First']),
            title: 'Zero vs First Conditional',
            subtitle: 'Так буває завжди чи це одна конкретна ситуація попереду?',
            leftName: 'Zero Conditional',
            leftTag: 'Правило / завжди',
            leftRule: 'Те, що відбувається щоразу за цієї умови. Обидві частини в Present Simple, if можна замінити на when.',
            leftExample: `If I ${L('eat')} late, I ${L('sleep')} badly.`,
            leftUa: 'Якщо я пізно їм, я погано сплю. (Так буває завжди.)',
            rightName: 'First Conditional',
            rightTag: 'Конкретне майбутнє',
            rightRule: 'Одна конкретна можлива ситуація попереду та її наслідок: if + Present Simple, will + V.',
            rightExample: `If I ${R('eat')} this pizza now, I ${R('will sleep')} badly tonight.`,
            rightUa: 'Якщо я з\'їм цю піцу зараз, я погано спатиму сьогодні вночі. (Один конкретний вечір.)',
            lifehack: 'Спробуй замінити if на whenever. Якщо зміст не змінився — це Zero. Якщо мова про один конкретний випадок у майбутньому — First.'
        },
        {
            id: 'first_vs_second',
            visual: at(REALITY, ['First', 'Second']),
            title: 'First vs Second Conditional',
            subtitle: 'Реальний шанс чи уява?',
            leftName: 'First Conditional',
            leftTag: 'Реально можливо',
            leftRule: 'Ти справді допускаєш, що це станеться, і плануєш наслідок.',
            leftExample: `If I ${L('get')} the job, I ${L('will move')} to Kyiv.`,
            leftUa: 'Якщо я отримаю цю роботу, я переїду до Києва. (Я пройшов співбесіду — шанс реальний.)',
            rightName: 'Second Conditional',
            rightTag: 'Малоймовірно / уявно',
            rightRule: 'Ситуація уявна або дуже малоймовірна. Past Simple тут — сигнал «нереально», а не минуле.',
            rightExample: `If I ${R('won')} the lottery, I ${R('would travel')} around the world.`,
            rightUa: 'Якби я виграв у лотерею, я б подорожував світом. (Я навіть квиток не купував.)',
            lifehack: 'Одна й та сама думка може бути в обох формах — усе залежить від того, наскільки ти віриш у подію. «If I get the job» — я на це розраховую; «If I got the job» — це було б диво.'
        },
        {
            id: 'second_vs_third',
            visual: at(REALITY, ['Second', 'Third']),
            title: 'Second vs Third Conditional',
            subtitle: 'Уява про зараз чи жаль про минуле?',
            leftName: 'Second Conditional',
            leftTag: 'Уява про зараз',
            leftRule: 'Теперішній стан речей не такий, як ми уявляємо. Ситуація ще актуальна.',
            leftExample: `If I ${L('knew')} her number, I ${L('would call')} her.`,
            leftUa: 'Якби я знав її номер, я б їй подзвонив. (Номера немає зараз.)',
            rightName: 'Third Conditional',
            rightTag: 'Інше минуле',
            rightRule: 'Подія вже відбулася інакше. Змінити нічого не можна — лише уявити або пошкодувати.',
            rightExample: `If I ${R('had known')} her number, I ${R('would have called')} her.`,
            rightUa: 'Якби я тоді знав її номер, я б їй подзвонив. (Момент уже минув.)',
            lifehack: 'Питай себе: «Це ще актуально зараз?» Так → Second. Ні, все вже сталося → Third. Шукай had + V3 в if-частині та would have + V3 у результаті.'
        },
        {
            id: 'third_vs_mixed',
            visual: MIXED_PAST_NOW,
            title: 'Third vs Mixed Conditional',
            subtitle: 'Результат у минулому чи зараз?',
            leftName: 'Third Conditional',
            leftTag: 'Результат тоді',
            leftRule: 'Інша умова в минулому → інший результат теж у минулому.',
            leftExample: `If I ${L('had studied')} harder, I ${L('would have passed')} the exam.`,
            leftUa: 'Якби я старанніше вчився, я б склав той іспит.',
            rightName: 'Mixed Conditional',
            rightTag: 'Результат зараз',
            rightRule: 'Інша умова в минулому → інший результат у теперішньому. Часто є now, today, still.',
            rightExample: `If I ${R('had studied')} harder, I ${R('would be')} a doctor now.`,
            rightUa: 'Якби я тоді старанніше вчився, я б зараз був лікарем.',
            lifehack: 'Дивись на результат: якщо там now, today, these days або стан, що триває зараз, — це Mixed (would + V). Якщо подія закінчилась у минулому — Third (would have + V3).'
        },
        {
            id: 'if_vs_when',
            visual: at(IF_WHEN, ['if', 'when']),
            title: 'If vs When',
            subtitle: 'Може статися чи точно станеться?',
            leftName: 'If',
            leftTag: 'Не впевнений',
            leftRule: 'Подія може статися, а може й ні.',
            leftExample: `${L('If')} I see Anna, I'll give her your message.`,
            leftUa: 'Якщо я побачу Анну (не факт, що побачу), передам їй твоє повідомлення.',
            rightName: 'When',
            rightTag: 'Точно станеться',
            rightRule: 'Подія обов\'язково станеться, питання лише — коли. Правило часу те саме: після when — Present Simple, без will.',
            rightExample: `${R('When')} I see Anna tomorrow, I'll give her your message.`,
            rightUa: 'Коли я побачу Анну завтра (ми домовилися зустрітися), передам їй твоє повідомлення.',
            lifehack: '«When I get home, I\'ll call you» — ти точно будеш удома. «If I get home early, I\'ll call you» — може, так, а може, ні. В обох випадках після if / when — без will.'
        },
        {
            id: 'if_not_vs_unless',
            visual: UNLESS,
            title: 'If … not vs Unless',
            subtitle: 'Два способи сказати «якщо не»',
            leftName: 'If … not',
            leftTag: 'Звичайне заперечення',
            leftRule: 'Заперечення стоїть в if-частині. Підходить завжди.',
            leftExample: `We'll miss the bus ${L('if')} we ${L("don't hurry")}.`,
            leftUa: 'Ми спізнимося на автобус, якщо не поквапимося.',
            rightName: 'Unless',
            rightTag: '= if … not',
            rightRule: 'Unless уже містить заперечення, тому дієслово після нього стверджувальне. Звучить коротше і природно в попередженнях.',
            rightExample: `We'll miss the bus ${R('unless')} we ${R('hurry')}.`,
            rightUa: 'Ми спізнимося на автобус, якщо не поквапимося.',
            lifehack: 'Після unless не став ще одне not: «unless we don\'t hurry» — помилка (подвійне заперечення). Unless = if not.'
        }
    ];

    // -------------------------------------------------------------
    // 3. TRAINER QUESTIONS (24 REAL-LIFE SITUATIONS)
    // -------------------------------------------------------------
    const QUESTIONS_DB = [
        {
            id: 1, type: 'real', tricky: true,
            category: 'First Conditional (без will після if)',
            context: 'Друг питає, чи підеш ти на пікнік у суботу. Прогноз погоди непевний.',
            sentence: 'If it ___ on Saturday, we will stay at home.',
            translation: 'Якщо в суботу буде дощ, ми залишимося вдома.',
            options: ['will rain', 'rains', 'rained', 'would rain'],
            correct: 1,
            tenseName: 'First Conditional',
            explanation: 'Реальна можлива ситуація в майбутньому → First Conditional. Після if ставимо Present Simple, навіть коли мова про майбутнє: «If it rains», а не «If it will rain».',
            visualHint: '[Умова: субота (можливо)] ──▶ [Результат: субота]'
        },
        {
            id: 2, type: 'real', tricky: false,
            category: 'Zero Conditional',
            context: 'Ти пояснюєш новому колезі, як працює кавомашина в офісі.',
            sentence: 'If you ___ the red button, the machine turns off.',
            translation: 'Якщо натиснеш червону кнопку, машина вимикається.',
            options: ['press', 'will press', 'pressed', 'would press'],
            correct: 0,
            tenseName: 'Zero Conditional',
            explanation: 'Це правило, яке працює щоразу → Zero Conditional: обидві частини в Present Simple (press → turns off).',
            visualHint: '[Щоразу натискаєш] ──▶ [Щоразу вимикається]'
        },
        {
            id: 3, type: 'real', tricky: false,
            category: 'First Conditional',
            context: 'Мама нагадує взяти куртку: увечері, за прогнозом, похолодає.',
            sentence: 'You ___ cold tonight if you don\'t take a jacket.',
            translation: 'Тобі буде холодно ввечері, якщо не візьмеш куртку.',
            options: ['would get', 'get', 'will get', 'got'],
            correct: 2,
            tenseName: 'First Conditional',
            explanation: 'Конкретний вечір і реальний наслідок → First Conditional: will get. Порядок частин може бути будь-який; коли if-частина в кінці, кома не потрібна.',
            visualHint: '[Не взяв куртку] ──▶ [Холодно сьогодні ввечері]'
        },
        {
            id: 4, type: 'unreal', tricky: true,
            category: 'Second Conditional (порада)',
            context: 'Друг постійно скаржиться на роботу, але не звільняється. Ти даєш пораду.',
            sentence: 'If I ___ you, I would look for a new job.',
            translation: 'На твоєму місці я б пошукав нову роботу.',
            options: ['am', 'was being', 'were', 'will be'],
            correct: 2,
            tenseName: 'Second Conditional',
            explanation: 'Порада через уявну ситуацію («на твоєму місці») → Second Conditional. Класична формула: If I were you… — were для всіх осіб.',
            visualHint: '[Уявно: я — це ти] ──▶ [Порада зараз]'
        },
        {
            id: 5, type: 'unreal', tricky: false,
            category: 'Second Conditional',
            context: 'Ти гортаєш фото Японії. Грошей на поїздку поки немає.',
            sentence: 'If I had enough money, I ___ to Japan this summer.',
            translation: 'Якби в мене було достатньо грошей, я б поїхав до Японії цього літа.',
            options: ['will go', 'would go', 'would have gone', 'go'],
            correct: 1,
            tenseName: 'Second Conditional',
            explanation: 'Грошей немає зараз — це уявна ситуація про теперішнє / майбутнє → Second Conditional: would + V.',
            visualHint: '[Уявно: є гроші] ──▶ [Поїздка цього літа]'
        },
        {
            id: 6, type: 'unreal', tricky: true,
            category: 'Third Conditional',
            context: 'Ти запізнився на співбесіду через затор і тепер шкодуєш.',
            sentence: 'If I ___ earlier, I wouldn\'t have been late for the interview.',
            translation: 'Якби я вийшов раніше, я б не запізнився на співбесіду.',
            options: ['left', 'would leave', 'had left', 'have left'],
            correct: 2,
            tenseName: 'Third Conditional',
            explanation: 'Жаль про минуле, яке вже не змінити → Third Conditional: if + Past Perfect (had left). Підказка — would have been у результаті.',
            visualHint: '[Уявно: вийшов раніше (минуле)] ──▶ [Не запізнився б (минуле)]'
        },
        {
            id: 7, type: 'unreal', tricky: false,
            category: 'Third Conditional',
            context: 'Подруга не прийшла на вечірку, бо ніхто їй про неї не сказав.',
            sentence: 'She ___ to the party if someone had told her about it.',
            translation: 'Вона б прийшла на вечірку, якби хтось їй про неї сказав.',
            options: ['would come', 'would have come', 'will come', 'came'],
            correct: 1,
            tenseName: 'Third Conditional',
            explanation: 'Вечірка вже минула, умова в Past Perfect (had told) → результат теж у минулому: would have come.',
            visualHint: '[Уявно: сказали б (минуле)] ──▶ [Прийшла б (минуле)]'
        },
        {
            id: 8, type: 'unreal', tricky: true,
            category: 'Mixed: минуле → зараз',
            context: 'Ти так і не навчився водити в молодості. Тепер щодня їздиш на роботу двома автобусами.',
            sentence: 'If I had learned to drive, I ___ two buses to work every day now.',
            translation: 'Якби я навчився водити, я б зараз не їздив щодня на роботу двома автобусами.',
            options: ['wouldn\'t take', 'wouldn\'t have taken', 'won\'t take', 'didn\'t take'],
            correct: 0,
            tenseName: 'Mixed Conditional',
            explanation: 'Умова в минулому (had learned), а результат — зараз («every day now») → Mixed Conditional: would + V.',
            visualHint: '[Уявно: навчився тоді] ──▶ [Інше життя ЗАРАЗ]'
        },
        {
            id: 9, type: 'unreal', tricky: true,
            category: 'Mixed: зараз → минуле',
            context: 'Твій друг боїться висоти, тому вчора не пішов з вами на оглядовий майданчик.',
            sentence: 'If he ___ afraid of heights, he would have come with us yesterday.',
            translation: 'Якби він не боявся висоти, він би пішов з нами вчора.',
            options: ['isn\'t', 'weren\'t', 'won\'t be', 'wouldn\'t be'],
            correct: 1,
            tenseName: 'Mixed Conditional',
            explanation: 'Страх висоти — постійна риса (і зараз, і завжди), тому умова як у Second (weren\'t). А результат — конкретна подія вчора → would have come. Це Mixed Conditional.',
            visualHint: '[Уявно: не боїться (завжди)] ──▶ [Пішов би (вчора)]'
        },
        {
            id: 10, type: 'real', tricky: true,
            category: 'Time clauses (as soon as)',
            context: 'Колега питає, коли ти надішлеш звіт. Ти чекаєш дані від клієнта.',
            sentence: 'I\'ll send you the report as soon as I ___ the data from the client.',
            translation: 'Я надішлю тобі звіт, щойно отримаю дані від клієнта.',
            options: ['will get', 'get', 'got', 'would get'],
            correct: 1,
            tenseName: 'First Conditional (time clause)',
            explanation: 'Після as soon as, when, before, after, until діє те саме правило, що й після if: Present Simple замість will, хоча мова про майбутнє.',
            visualHint: '[Отримаю дані] ──▶ [Одразу надішлю звіт]'
        },
        {
            id: 11, type: 'real', tricky: true,
            category: 'Unless',
            context: 'Керівник попереджає команду про дедлайн.',
            sentence: 'We won\'t finish the project on time unless we ___ more people.',
            translation: 'Ми не завершимо проєкт вчасно, якщо не наймемо більше людей.',
            options: ['don\'t hire', 'hire', 'won\'t hire', 'hired'],
            correct: 1,
            tenseName: 'First Conditional (unless)',
            explanation: 'Unless = if not. Після unless дієслово стверджувальне: «unless we hire» = «if we don\'t hire». «Unless we don\'t hire» — подвійне заперечення.',
            visualHint: '[Не наймемо людей] ──▶ [Не встигнемо]'
        },
        {
            id: 12, type: 'real', tricky: false,
            category: 'Zero Conditional',
            context: 'Ти пояснюєш дитині, що відбувається з рослинами без сонця.',
            sentence: 'Plants ___ if they don\'t get enough light.',
            translation: 'Рослини гинуть, якщо не отримують достатньо світла.',
            options: ['die', 'will die', 'would die', 'died'],
            correct: 0,
            tenseName: 'Zero Conditional',
            explanation: 'Загальна правда, закон природи → Zero Conditional: обидві частини в Present Simple.',
            visualHint: '[Завжди мало світла] ──▶ [Завжди гинуть]'
        },
        {
            id: 13, type: 'unreal', tricky: false,
            category: 'Second Conditional',
            context: 'Ти дивишся на дорогий годинник у вітрині й кажеш другові.',
            sentence: 'I would buy that watch if it ___ so expensive.',
            translation: 'Я б купив той годинник, якби він не був такий дорогий.',
            options: ['isn\'t', 'won\'t be', 'weren\'t', 'hadn\'t been'],
            correct: 2,
            tenseName: 'Second Conditional',
            explanation: 'Годинник дорогий зараз — уявляємо інший теперішній стан → Second Conditional: if + Past Simple (weren\'t). Had been означало б минуле, а мова про теперішнє.',
            visualHint: '[Уявно: дешевий зараз] ──▶ [Купив би]'
        },
        {
            id: 14, type: 'unreal', tricky: false,
            category: 'Third Conditional',
            context: 'Ти розповідаєш, як випадково познайомився з дружиною на концерті.',
            sentence: 'If I hadn\'t gone to that concert, I ___ my wife.',
            translation: 'Якби я не пішов на той концерт, я б ніколи не зустрів свою дружину.',
            options: ['would never meet', 'would never have met', 'will never meet', 'never met'],
            correct: 1,
            tenseName: 'Third Conditional',
            explanation: 'Знайомство — подія в минулому, умова в Past Perfect (hadn\'t gone) → would have + V3: would never have met.',
            visualHint: '[Уявно: не пішов (минуле)] ──▶ [Не зустрів би (минуле)]'
        },
        {
            id: 15, type: 'real', tricky: false,
            category: 'First Conditional (наказовий спосіб)',
            context: 'Друг уперше їде до тебе в гості й боїться заблукати.',
            sentence: 'If you ___ lost, call me.',
            translation: 'Якщо заблукаєш, подзвони мені.',
            options: ['will get', 'get', 'got', 'would get'],
            correct: 1,
            tenseName: 'First Conditional',
            explanation: 'Реальна ситуація, а в результаті — наказовий спосіб (call me). В if-частині, як завжди в First, — Present Simple.',
            visualHint: '[Можливо заблукаєш] ──▶ [Подзвони]'
        },
        {
            id: 16, type: 'unreal', tricky: true,
            category: 'Second Conditional',
            context: 'Квитків на концерт уже немає, але ти уявляєш вечір мрії.',
            sentence: 'If there ___ tickets left, we would go to the concert tonight.',
            translation: 'Якби ще лишилися квитки, ми б пішли на концерт сьогодні ввечері.',
            options: ['are', 'were', 'will be', 'had been'],
            correct: 1,
            tenseName: 'Second Conditional',
            explanation: 'Квитків немає — ситуація нереальна, але про сьогодні → Second Conditional: if there were…, would go.',
            visualHint: '[Уявно: є квитки] ──▶ [Пішли б сьогодні]'
        },
        {
            id: 17, type: 'unreal', tricky: false,
            category: 'Third Conditional',
            context: 'Ти не поставив будильник і проспав важливу зустріч.',
            sentence: 'I ___ the meeting if I had set an alarm.',
            translation: 'Я б не пропустив зустріч, якби поставив будильник.',
            options: ['wouldn\'t miss', 'won\'t miss', 'wouldn\'t have missed', 'didn\'t miss'],
            correct: 2,
            tenseName: 'Third Conditional',
            explanation: 'Зустріч уже пропущено, умова в Past Perfect (had set) → wouldn\'t have missed.',
            visualHint: '[Уявно: поставив будильник] ──▶ [Не проспав би]'
        },
        {
            id: 18, type: 'unreal', tricky: true,
            category: 'Mixed: минуле → зараз',
            context: 'Після школи ти не поїхав навчатися за кордон. Зараз шукаєш роботу з англійською.',
            sentence: 'If I had studied abroad, my English ___ much better now.',
            translation: 'Якби я навчався за кордоном, моя англійська зараз була б набагато кращою.',
            options: ['would be', 'would have been', 'will be', 'is'],
            correct: 0,
            tenseName: 'Mixed Conditional',
            explanation: 'Рішення в минулому (had studied), а результат — теперішній стан (now) → Mixed Conditional: would be.',
            visualHint: '[Уявно: вчився за кордоном] ──▶ [Краща англійська ЗАРАЗ]'
        },
        {
            id: 19, type: 'real', tricky: false,
            category: 'Zero Conditional',
            context: 'Сусідка питає, чому в неї постійно скисає молоко на підвіконні.',
            sentence: 'If you leave milk in the sun, it ___ sour.',
            translation: 'Якщо залишити молоко на сонці, воно скисає.',
            options: ['goes', 'will have gone', 'would go', 'went'],
            correct: 0,
            tenseName: 'Zero Conditional',
            explanation: 'Це відбувається щоразу — загальний факт → Zero Conditional: Present Simple в обох частинах.',
            visualHint: '[Щоразу на сонці] ──▶ [Щоразу скисає]'
        },
        {
            id: 20, type: 'real', tricky: false,
            category: 'First Conditional',
            context: 'Ти домовляєшся з другом про зустріч після роботи.',
            sentence: 'If I finish work early, I ___ you at the café.',
            translation: 'Якщо я рано закінчу роботу, я зустріну тебе в кафе.',
            options: ['meet', 'would meet', 'will meet', 'met'],
            correct: 2,
            tenseName: 'First Conditional',
            explanation: 'Реальний план на сьогодні → First Conditional: if + Present Simple (finish), will + V (will meet).',
            visualHint: '[Можливо закінчу рано] ──▶ [Зустрінемося в кафе]'
        },
        {
            id: 21, type: 'unreal', tricky: false,
            category: 'Second Conditional (питання)',
            context: 'Подруга питає, де б ти жив, якби міг обрати будь-яке місце у світі.',
            sentence: 'Where ___ you live if you could live anywhere in the world?',
            translation: 'Де б ти жив, якби міг жити будь-де у світі?',
            options: ['will', 'would', 'did', 'do'],
            correct: 1,
            tenseName: 'Second Conditional',
            explanation: 'Уявна ситуація (could live anywhere) → Second Conditional. У питанні would стоїть перед підметом: Where would you live…?',
            visualHint: '[Уявно: можна будь-де] ──▶ [Де б жив?]'
        },
        {
            id: 22, type: 'unreal', tricky: false,
            category: 'Third Conditional',
            context: 'Твоя команда програла фінал, бо найкращий гравець був травмований.',
            sentence: 'We ___ the final if our best player hadn\'t been injured.',
            translation: 'Ми б виграли фінал, якби наш найкращий гравець не був травмований.',
            options: ['would win', 'will win', 'would have won', 'won'],
            correct: 2,
            tenseName: 'Third Conditional',
            explanation: 'Фінал уже зіграно, умова в Past Perfect (hadn\'t been injured) → would have won.',
            visualHint: '[Уявно: не травмований] ──▶ [Виграли б фінал]'
        },
        {
            id: 23, type: 'real', tricky: true,
            category: 'If vs When',
            context: 'Ти точно будеш удома ввечері й обіцяєш подзвонити подрузі.',
            sentence: '___ I get home tonight, I\'ll call you.',
            translation: 'Коли прийду додому ввечері, подзвоню тобі.',
            options: ['If', 'When', 'Unless', 'Would'],
            correct: 1,
            tenseName: 'If vs When',
            explanation: 'Ти точно будеш удома — це питання часу, а не умови → when. If означало б «якщо взагалі дістанусь додому».',
            visualHint: '[Точно прийду] ──▶ [Подзвоню]'
        },
        {
            id: 24, type: 'real', tricky: true,
            category: 'In case',
            context: 'Небо ясне, але ти береш парасольку про всяк випадок.',
            sentence: 'I\'ll take an umbrella in case it ___ later.',
            translation: 'Візьму парасольку на випадок, якщо пізніше піде дощ.',
            options: ['will rain', 'rains', 'rained', 'would rain'],
            correct: 1,
            tenseName: 'In case',
            explanation: 'In case = «на випадок, якщо». Як і після if, тут Present Simple, а не will. Зверни увагу: in case ≠ if — парасольку я беру в будь-якому разі.',
            visualHint: '[Беру парасольку зараз] ──▶ [Про всяк випадок]'
        }
    ];

    EP.registerTopic({
        id: 'conditionals',
        title: 'Conditionals',
        brand: { main: 'Conditionals', accent: 'Master' },
        subtitle: 'Умовні речення: реальне, уявне і жаль про минуле',
        footerTip: 'Порада: спочатку визнач, <b>реальна</b> умова чи <b>уявна</b>, а потім — <b>про який час</b> умова і результат.',
        modules: ['overview', 'versus', 'trainer'],

        overview: {
            tabLabel: '🧭 Карта умов',
            mobileLabel: '🧭 Карта',
            intro: {
                label: '💡 Два питання — і тип умови зрозумілий',
                visual: REALITY,
                html: [
                    '<b>1. Це реально чи уявно?</b> Реально може статися → <span class="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 font-semibold">Zero / First</span>. Уява, мрія, жаль → <span class="px-1.5 py-0.5 rounded bg-violet-100 dark:bg-violet-900/50 text-violet-800 dark:text-violet-300 font-semibold">Second / Third / Mixed</span>.',
                    '<b>2. Про який час умова і результат?</b> Дивись на стрілку «Умова → Результат» на кожній картці.',
                    '<span class="text-sm text-slate-500 dark:text-slate-400">Кома: <i>If it rains, we\'ll stay</i> — кома є; <i>We\'ll stay if it rains</i> — коми немає.</span>'
                ]
            },
            columns: [
                { id: 'real', label: 'Реальна умова', hint: 'Може статися насправді або стається завжди', tone: 'emerald' },
                { id: 'unreal', label: 'Нереальна умова', hint: 'Уявляємо, мріємо, радимо або шкодуємо', tone: 'violet' }
            ],
            items: TYPES
        },

        versus: {
            tabLabel: '⚔️ Битва умов',
            title: '⚔️ Битва умов: де найчастіше плутаються',
            description: 'Обери пару, яку легко переплутати, і подивись, яке питання ставить собі носій мови.',
            pairs: VERSUS_PAIRS
        },

        trainer: {
            tabLabel: '🎯 Тренажер',
            filters: [
                { id: 'real', label: 'Реальні (Zero / First)', match: { type: 'real' } },
                { id: 'unreal', label: 'Уявні (Second / Third / Mixed)', match: { type: 'unreal' } },
                { id: 'tricky', label: '🔥 Складні контрасти', match: { tricky: true } }
            ],
            questions: QUESTIONS_DB
        }
    });
})();
