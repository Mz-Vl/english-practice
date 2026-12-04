/**
 * Topic: Connectors (linking words for logical speech and writing).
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

    const c = text => `<span class="${HL}">${text}</span>`;
    const L = text => `<mark class="${MARK_LEFT}">${text}</mark>`;
    const R = text => `<mark class="${MARK_RIGHT}">${text}</mark>`;

    const CHIP = 'px-2 py-1 rounded-lg text-xs font-semibold';
    const patternsHtml = `
        <div class="mt-3 grid gap-1.5 sm:grid-cols-3 text-xs" data-testid="connector-patterns">
            <div class="${CHIP} bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200"><b>Сполучник + речення</b><br>although / because / so that + <i>підмет + дієслово</i></div>
            <div class="${CHIP} bg-violet-100 text-violet-800 dark:bg-violet-900/60 dark:text-violet-200"><b>Прийменник + іменник / V-ing</b><br>despite / because of / due to + <i>the rain / being late</i></div>
            <div class="${CHIP} bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-200"><b>Зв'язка між реченнями</b><br>A. However, B. · A. Therefore, B.</div>
        </div>`;

    // Memory pictures (rendered by assets/js/core/visuals.js).
    const tl = (title, marks, caption) => ({ type: 'timeline', title, marks, caption });
    const tr = (title, fromLabel, from, toLabel, to, caption) => ({ type: 'transform', title, fromLabel, from, toLabel, to, caption });
    /** A word of a transform: same `k` in both sentences = the same word moving. */
    const T = (t, k, hl) => ({ t, k: k || t, hl: !!hl });
    const at = (scale, active, caption) => Object.assign({}, scale, { active }, caption ? { caption } : {});

    const BUT_HOWEVER = tr('but → However: нове речення', 'but', [T('It was late,', 'a'), T('but', 'c', true), T('we continued.', 'b')],
        'However', [T('It was late.', 'a'), T('However,', 'c', true), T('we continued.', 'b')],
        'However починає нове речення: крапка перед ним, кома після.');
    const ALTHOUGH_DESPITE = tr('although + речення → despite + іменник', 'although', [T('Although', 'c', true), T('it was raining,', 'x'), T('we went out.', 'r')],
        'despite', [T('Despite', 'c', true), T('the rain,', 'x'), T('we went out.', 'r')],
        'Після despite немає підмета з дієсловом — тільки іменник або -ing.');
    const BECAUSE_OF = tr('because + речення → because of + іменник', 'because', [T('We stayed home', 's'), T('because', 'c', true), T('it rained.', 'x')],
        'because of', [T('We stayed home', 's'), T('because of', 'c', true), T('the rain.', 'x')]);
    const SO_THEREFORE = tr('so → Therefore: формальніше', 'so', [T('The tests failed,', 'a'), T('so', 'c', true), T('we postponed the release.', 'b')],
        'Therefore', [T('The tests failed.', 'a'), T('Therefore,', 'c', true), T('we postponed the release.', 'b')]);

    // -------------------------------------------------------------
    // 1. OVERVIEW: grouped by the logical relation
    // -------------------------------------------------------------
    const ITEMS = [
        {
            id: 'however', column: 'contrast',
            visual: BUT_HOWEVER,
            name: 'but / however', short: 'Але / однак',
            flow: [{ label: 'but', value: 'всередині речення' }, { label: 'however', value: 'на початку нового речення' }],
            formula: [
                { label: 'but', value: 'A, but B.' },
                { label: 'however', value: 'A. However, B.  ·  A; however, B.' }
            ],
            essence: 'Протиставити дві думки: «а от…», «проте…».',
            nuance: 'But — розмовне, з\'єднує частини одного речення. However — формальніше, зазвичай починає нове речення і йде з комою: «However, …».',
            markers: ['but', 'However,', 'though (в кінці, розмовне)'],
            scenarioTag: 'Статус-апдейт',
            exampleEn: `The tests passed locally. ${c('However')}, they failed in CI.`,
            exampleUa: 'Локально тести пройшли. Однак у CI вони впали.',
            exampleWhy: 'Протиставлення між двома реченнями → However,'
        },
        {
            id: 'although', column: 'contrast',
            visual: ALTHOUGH_DESPITE,
            name: 'although / even though', short: 'Хоча',
            flow: [{ label: 'Далі', value: 'підмет + дієслово' }, { label: 'Сила', value: 'even though — сильніше' }],
            formula: [
                { label: 'Форма', value: 'Although + S + V, …  /  … although + S + V' },
                { label: 'Сила', value: 'even though = «попри те, що (і це дивно)»' }
            ],
            essence: 'Визнати факт, який не змінює головного: «хоча…».',
            nuance: 'Після although — ціле речення з дієсловом. Не кажи «although, but…» — в англійській або although, або but, не обидва.',
            markers: ['although', 'even though', 'though'],
            scenarioTag: 'Ретро',
            exampleEn: `${c('Although')} the deadline was tight, we released on time.`,
            exampleUa: 'Хоча дедлайн був жорсткий, ми зарелізились вчасно.',
            exampleWhy: 'Хоча + речення з дієсловом → Although.'
        },
        {
            id: 'despite', column: 'contrast',
            visual: ALTHOUGH_DESPITE,
            name: 'despite / in spite of', short: 'Незважаючи на',
            flow: [{ label: 'Далі', value: 'іменник або V-ing' }, { label: 'Не', value: 'despite of ✗' }],
            formula: [
                { label: 'Форма', value: 'Despite / In spite of + noun / V-ing' },
                { label: 'З реченням', value: 'despite the fact that + S + V' }
            ],
            essence: 'Те саме «хоча», але після нього — іменник або V-ing, не речення.',
            nuance: 'Despite — без of, in spite — обов\'язково з of. «Despite being tired» ✓, «despite I was tired» ✗.',
            markers: ['despite the rain', 'in spite of', 'despite being'],
            scenarioTag: 'Дорога на роботу',
            exampleEn: `${c('Despite')} the heavy traffic, I arrived on time.`,
            exampleUa: 'Незважаючи на затори, я приїхав вчасно.',
            exampleWhy: 'Далі іменник (the traffic) → Despite.'
        },
        {
            id: 'whereas', column: 'contrast',
            name: 'whereas / while', short: 'Тоді як',
            flow: [{ label: 'Що', value: 'порівняння двох сторін' }, { label: 'Стиль', value: 'нейтральний / формальний' }],
            formula: [
                { label: 'Форма', value: 'A + S + V, whereas B + S + V' },
                { label: 'Розмовне', value: 'while = whereas' }
            ],
            essence: 'Порівняти дві різні речі: «я — так, а він — інакше».',
            nuance: 'Ідеальне для порівнянь у співбесіді чи документації: «Manual testing is flexible, whereas automation is faster».',
            markers: ['whereas', 'while', 'on the other hand'],
            scenarioTag: 'Співбесіда',
            exampleEn: `I prefer exploratory testing, ${c('whereas')} my colleague loves automation.`,
            exampleUa: 'Я віддаю перевагу дослідницькому тестуванню, тоді як колега любить автоматизацію.',
            exampleWhy: 'Порівняння двох людей → whereas.'
        },
        {
            id: 'because', column: 'cause',
            visual: BECAUSE_OF,
            name: 'because / because of', short: 'Тому що / через',
            flow: [{ label: 'because', value: '+ речення' }, { label: 'because of', value: '+ іменник' }],
            formula: [
                { label: 'Речення', value: 'because + S + V  (because it rained)' },
                { label: 'Іменник', value: 'because of + noun  (because of the rain)' }
            ],
            essence: 'Назвати причину.',
            nuance: 'Та сама логіка, що although / despite: після because — речення, після because of — іменник.',
            markers: ['because', 'because of', "'cause (розм.)"],
            scenarioTag: 'Запізнення',
            exampleEn: `The release was delayed ${c('because of')} a critical bug.`,
            exampleUa: 'Реліз відклали через критичний баг.',
            exampleWhy: 'Далі іменник (a bug) → because of.'
        },
        {
            id: 'due_to', column: 'cause',
            name: 'due to / since / as', short: 'Через / оскільки',
            flow: [{ label: 'due to', value: '+ іменник, офіційно' }, { label: 'since / as', value: '+ речення, причина відома' }],
            formula: [
                { label: 'due to', value: 'The flight was cancelled due to bad weather.' },
                { label: 'since / as', value: 'Since you\'re here, let\'s start.' }
            ],
            essence: 'Due to — офіційне «через»; since / as — «оскільки» (причина очевидна для обох).',
            nuance: 'Due to звучить як в оголошеннях і звітах. Since тут — не «відтоді», а «оскільки».',
            markers: ['due to', 'since', 'as', 'owing to'],
            scenarioTag: 'Інцидент-звіт',
            exampleEn: `The service was unavailable ${c('due to')} a network outage.`,
            exampleUa: 'Сервіс був недоступний через збій мережі.',
            exampleWhy: 'Офіційна причина + іменник → due to.'
        },
        {
            id: 'so', column: 'cause',
            name: 'so', short: 'Тож, тому',
            flow: [{ label: 'Причина', value: 'перша частина' }, { label: 'Результат', value: 'після so' }],
            formula: [
                { label: 'Форма', value: 'Cause, so result.' },
                { label: 'Не плутай', value: 'so that = щоб (мета)' }
            ],
            essence: 'Розмовний спосіб показати результат: «…, тож…».',
            nuance: 'Because вказує на причину, so — на наслідок: «It rained, so I stayed home» = «I stayed home because it rained».',
            markers: [', so', 'so that (мета)'],
            scenarioTag: 'Стендап',
            exampleEn: `The server was down, ${c('so')} we couldn't test anything.`,
            exampleUa: 'Сервер лежав, тож ми не могли нічого тестувати.',
            exampleWhy: 'Наслідок у розмові → so.'
        },
        {
            id: 'therefore', column: 'cause',
            visual: SO_THEREFORE,
            name: 'therefore / as a result', short: 'Тому / в результаті',
            flow: [{ label: 'Позиція', value: 'на початку речення' }, { label: 'Стиль', value: 'письмово, звіти' }],
            formula: [
                { label: 'Форма', value: 'A. Therefore, B.  ·  A. As a result, B.' },
                { label: 'Розмовне', value: '= so' }
            ],
            essence: 'Формальне «тому» — для звітів, листів, баг-репортів.',
            nuance: 'Therefore — логічний висновок, as a result — фактичний наслідок. Обидва зазвичай починають нове речення з комою.',
            markers: ['Therefore,', 'As a result,', 'Consequently,', 'That\'s why'],
            scenarioTag: 'Пост-мортем',
            exampleEn: `The cache was not cleared. ${c('As a result')}, users saw old data.`,
            exampleUa: 'Кеш не очистили. У результаті користувачі бачили старі дані.',
            exampleWhy: 'Наслідок у звіті, нове речення → As a result,'
        },
        {
            id: 'also', column: 'addition',
            name: 'also / too / as well', short: 'Також',
            flow: [{ label: 'also', value: 'перед дієсловом' }, { label: 'too / as well', value: 'в кінці речення' }],
            formula: [
                { label: 'also', value: 'We also need logs.  ·  I can also help.' },
                { label: 'too / as well', value: 'We need logs too. / … as well.' }
            ],
            essence: 'Додати ще один факт: «також, теж».',
            nuance: 'Головне — позиція: also всередині (перед основним дієсловом, після to be), too і as well — в кінці.',
            markers: ['also', 'too', 'as well'],
            scenarioTag: 'Розмова',
            exampleEn: `I speak Ukrainian and English. I ${c('also')} speak a bit of Polish.`,
            exampleUa: 'Я розмовляю українською та англійською. Також трохи говорю польською.',
            exampleWhy: 'Перед дієсловом → also.'
        },
        {
            id: 'moreover', column: 'addition',
            name: 'in addition / moreover', short: 'Крім того',
            flow: [{ label: 'Позиція', value: 'на початку речення' }, { label: 'Стиль', value: 'формальний' }],
            formula: [
                { label: 'Форма', value: 'A. In addition, B.  ·  A. Moreover, B.' },
                { label: 'Прийменник', value: 'in addition to + noun / V-ing' }
            ],
            essence: 'Додати ще один (часто сильніший) аргумент у листі, звіті, на співбесіді.',
            nuance: 'Moreover — «ба більше», підсилює. In addition to + V-ing: «In addition to testing, I write docs».',
            markers: ['In addition,', 'Moreover,', 'Furthermore,', 'in addition to'],
            scenarioTag: 'Резюме',
            exampleEn: `I have strong manual testing skills. ${c('In addition')}, I write Playwright tests.`,
            exampleUa: 'Маю сильні навички ручного тестування. Крім того, пишу тести на Playwright.',
            exampleWhy: 'Додати аргумент у формальному тексті → In addition,'
        },
        {
            id: 'besides', column: 'addition',
            name: 'besides', short: 'До того ж, та й',
            flow: [{ label: 'Що', value: 'ще одна причина' }, { label: 'Стиль', value: 'розмовний' }],
            formula: [
                { label: 'Зв\'язка', value: "I can't go. Besides, I'm tired." },
                { label: 'Прийменник', value: 'besides + noun = крім (на додачу)' }
            ],
            essence: 'Додати ще одну причину в розмові: «та й…, до того ж…».',
            nuance: 'Besides (з s) — «до того ж»; beside (без s) — «поруч». Besides Java = крім Java ще й…; except Java = все, крім Java.',
            markers: ['Besides,', 'besides that', 'beside (поруч)'],
            scenarioTag: 'Вечір п\'ятниці',
            exampleEn: `I don't want to go out — it's raining. ${c('Besides')}, I'm exhausted.`,
            exampleUa: 'Не хочу нікуди йти — дощить. Та й я виснажений.',
            exampleWhy: 'Ще одна причина в розмові → Besides,'
        },
        {
            id: 'in_order_to', column: 'purpose',
            name: 'to / in order to / so that', short: 'Щоб',
            flow: [{ label: 'to / in order to', value: '+ інфінітив' }, { label: 'so that', value: '+ речення (can/will)' }],
            formula: [
                { label: 'Інфінітив', value: 'I came early (in order) to set up the demo.' },
                { label: 'Речення', value: '… so that everyone can reproduce it.' }
            ],
            essence: 'Назвати мету: «щоб…».',
            nuance: 'Не кажи «for to do» і «for doing» для мети людини. So that — коли в другій частині інший підмет: «so that the team can…».',
            markers: ['to + V', 'in order to', 'so that', 'so as not to'],
            scenarioTag: 'Баг-репорт',
            exampleEn: `Write clear steps ${c('so that')} anyone can reproduce the bug.`,
            exampleUa: 'Пиши чіткі кроки, щоб будь-хто міг відтворити баг.',
            exampleWhy: 'Мета + новий підмет (anyone) → so that.'
        },
        {
            id: 'for_example', column: 'purpose',
            name: 'for example / such as', short: 'Наприклад',
            flow: [{ label: 'such as', value: 'перед списком іменників' }, { label: 'for example', value: 'перед реченням' }],
            formula: [
                { label: 'such as', value: 'browsers such as Chrome and Safari' },
                { label: 'for example', value: 'Some tests are slow. For example, the export test takes 2 min.' }
            ],
            essence: 'Навести приклад.',
            nuance: 'Such as — всередині речення перед іменниками, без коми після. For example (e.g.) — гнучке, часто з комами. «Like» — розмовна заміна such as.',
            markers: ['such as', 'for example', 'for instance', 'e.g.'],
            scenarioTag: 'Документація',
            exampleEn: `We test on major browsers ${c('such as')} Chrome, Safari and Firefox.`,
            exampleUa: 'Ми тестуємо в основних браузерах, як-от Chrome, Safari та Firefox.',
            exampleWhy: 'Перед списком іменників → such as.'
        },
        {
            id: 'otherwise', column: 'purpose',
            name: 'otherwise / unless', short: 'Інакше / якщо не',
            flow: [{ label: 'otherwise', value: 'інакше (наслідок)' }, { label: 'unless', value: '= if … not' }],
            formula: [
                { label: 'otherwise', value: 'Save your work, otherwise you\'ll lose it.' },
                { label: 'unless', value: 'We won\'t release unless all tests pass.' }
            ],
            essence: 'Попередити про наслідок або поставити умову.',
            nuance: 'Unless вже містить заперечення: «unless it doesn\'t pass» ✗ — подвійне. Після unless — теперішній час, як у First Conditional.',
            markers: ['otherwise', 'unless', 'or else'],
            scenarioTag: 'Реліз-чекліст',
            exampleEn: `We won't release ${c('unless')} all critical tests pass.`,
            exampleUa: 'Ми не релізимо, якщо не пройдуть усі критичні тести.',
            exampleWhy: 'Умова «якщо не» → unless.'
        },
        {
            id: 'in_other_words', column: 'purpose',
            name: 'in other words / overall', short: 'Іншими словами / загалом',
            flow: [{ label: 'Пояснити', value: 'in other words' }, { label: 'Підсумувати', value: 'overall, to sum up' }],
            formula: [
                { label: 'Пояснити', value: 'In other words, … / That is, …' },
                { label: 'Підсумок', value: 'Overall, … / To sum up, … / In short, …' }
            ],
            essence: 'Перефразувати складне простіше або підсумувати сказане.',
            nuance: 'Рятівні фрази на дзвінку: «In other words, the fix is not ready yet». Overall — для коротких підсумків спринту.',
            markers: ['in other words', 'overall', 'to sum up', 'in short'],
            scenarioTag: 'Демо для клієнта',
            exampleEn: `The build is unstable. ${c('In other words')}, we can't release today.`,
            exampleUa: 'Збірка нестабільна. Іншими словами, сьогодні релізу не буде.',
            exampleWhy: 'Пояснити простіше → In other words,'
        }
    ];

    // -------------------------------------------------------------
    // 2. VERSUS
    // -------------------------------------------------------------
    const VERSUS_PAIRS = [
        {
            id: 'although_vs_despite',
            visual: ALTHOUGH_DESPITE,
            title: 'although vs despite',
            subtitle: 'Речення чи іменник?',
            leftName: 'although', leftTag: '+ підмет + дієслово',
            leftRule: 'Після although іде повне речення.',
            leftExample: `${L('Although it was raining')}, we went out.`,
            leftUa: 'Хоча йшов дощ, ми вийшли.',
            rightName: 'despite', rightTag: '+ іменник / V-ing',
            rightRule: 'Після despite / in spite of — іменник або -ing.',
            rightExample: `${R('Despite the rain')}, we went out.`,
            rightUa: 'Незважаючи на дощ, ми вийшли.',
            lifehack: 'Бачиш після пропуску дієслово з підметом (it was) → although. Бачиш іменник чи -ing (the rain, being) → despite.'
        },
        {
            id: 'because_vs_because_of',
            visual: BECAUSE_OF,
            title: 'because vs because of',
            subtitle: 'Та сама логіка, що з although',
            leftName: 'because', leftTag: '+ речення',
            leftRule: 'Причина — ціле речення з дієсловом.',
            leftExample: `I was late ${L('because the bus broke down')}.`,
            leftUa: 'Я запізнився, бо автобус зламався.',
            rightName: 'because of / due to', rightTag: '+ іменник',
            rightRule: 'Причина — іменник або іменникова фраза.',
            rightExample: `I was late ${R('because of the traffic')}.`,
            rightUa: 'Я запізнився через затори.',
            lifehack: 'Пара «although ↔ despite» і «because ↔ because of» працюють однаково: сполучник + речення, прийменник + іменник.'
        },
        {
            id: 'but_vs_however',
            visual: BUT_HOWEVER,
            title: 'but vs however',
            subtitle: 'Розмова чи лист?',
            leftName: 'but', leftTag: 'Всередині речення',
            leftRule: 'Розмовне, з\'єднує дві частини одного речення через кому.',
            leftExample: `The fix works, ${L('but')} it's slow.`,
            leftUa: 'Виправлення працює, але повільно.',
            rightName: 'however', rightTag: 'Нове речення + кома',
            rightRule: 'Формальне, починає нове речення або йде після «;».',
            rightExample: `The fix works. ${R('However,')} it's slow.`,
            rightUa: 'Виправлення працює. Однак воно повільне.',
            lifehack: '«…, however it\'s slow» між двома реченнями через кому — типова помилка. Або «, but», або «. However,».'
        },
        {
            id: 'so_vs_therefore',
            visual: SO_THEREFORE,
            title: 'so vs therefore',
            subtitle: 'Те саме «тому», різний стиль',
            leftName: 'so', leftTag: 'Розмова, чат',
            leftRule: 'Через кому всередині речення.',
            leftExample: `The API was down, ${L('so')} we postponed the tests.`,
            leftUa: 'API лежало, тож ми відклали тести.',
            rightName: 'therefore', rightTag: 'Звіт, лист, документація',
            rightRule: 'На початку нового речення, з комою.',
            rightExample: `The API was unavailable. ${R('Therefore,')} testing was postponed.`,
            rightUa: 'API було недоступне. Тому тестування відклали.',
            lifehack: 'У Slack пиши so, у пост-мортемі — therefore / as a result. Сенс однаковий.'
        },
        {
            id: 'to_vs_so_that',
            title: 'in order to vs so that',
            subtitle: 'Мета: інфінітив чи речення?',
            leftName: '(in order) to', leftTag: '+ дієслово (той самий підмет)',
            leftRule: 'Я роблю щось, щоб я сам щось зробив.',
            leftExample: `I came early ${L('to set up')} the demo.`,
            leftUa: 'Я прийшов раніше, щоб налаштувати демо.',
            rightName: 'so that', rightTag: '+ речення (часто інший підмет)',
            rightRule: 'Я роблю щось, щоб хтось інший міг / зміг щось.',
            rightExample: `I shared my screen ${R('so that everyone could see')} the bug.`,
            rightUa: 'Я показав екран, щоб усі могли побачити баг.',
            lifehack: 'Після so that зазвичай can / could / will / would. «For to do» — помилка завжди.'
        },
        {
            id: 'such_as_vs_for_example',
            title: 'such as vs for example',
            subtitle: 'Де ставити приклад?',
            leftName: 'such as', leftTag: 'Перед іменниками',
            leftRule: 'Всередині речення, одразу перед списком.',
            leftExample: `Tools ${L('such as')} Jira and TestRail help a lot.`,
            leftUa: 'Інструменти на кшталт Jira і TestRail дуже допомагають.',
            rightName: 'for example', rightTag: 'Гнучкий, перед реченням',
            rightRule: 'Може стояти на початку речення, в середині чи в кінці з комами.',
            rightExample: `Some tests are slow. ${R('For example,')} the export test takes two minutes.`,
            rightUa: 'Деякі тести повільні. Наприклад, тест експорту триває дві хвилини.',
            lifehack: 'Якщо приклад — ціле речення, такого «such as» не буває: тільки for example / for instance.'
        },
        {
            id: 'also_too_as_well',
            title: 'also vs too / as well',
            subtitle: 'Позиція в реченні',
            leftName: 'also', leftTag: 'В середині',
            leftRule: 'Перед основним дієсловом, але після am/is/are і допоміжних.',
            leftExample: `She ${L('also')} writes automated tests.`,
            leftUa: 'Вона також пише автотести.',
            rightName: 'too / as well', rightTag: 'В кінці',
            rightRule: 'Наприкінці речення. As well — трохи британськіше.',
            rightExample: `She writes automated tests ${R('too')}.`,
            rightUa: 'Вона й автотести пише.',
            lifehack: 'У запереченні — either: «I don\'t like it either» (мені теж не подобається), не «too».'
        }
    ];

    // -------------------------------------------------------------
    // 3. TRAINER QUESTIONS (24 REAL-LIFE SITUATIONS)
    // -------------------------------------------------------------
    const QUESTIONS_DB = [
        {
            id: 1, type: 'contrast', tricky: false, category: 'however',
            context: 'Пишеш статус-апдейт: локально все добре, а в CI — ні.',
            sentence: 'The tests passed locally. ___, they failed in CI.',
            translation: 'Локально тести пройшли. Однак у CI вони впали.',
            options: ['However', 'Although', 'Despite', 'Because'], correct: 0, tenseName: 'However,',
            explanation: 'Протиставлення на початку нового речення з комою → However. Although і despite не стоять окремо перед комою.', visualHint: 'A. However, B.'
        },
        {
            id: 2, type: 'contrast', tricky: true, category: 'although vs despite',
            context: 'Ретро: збірка була зелена, але фіча не працювала.',
            sentence: '___ the build was green, the feature didn\'t work.',
            translation: 'Хоча збірка була зелена, фіча не працювала.',
            options: ['Although', 'Despite', 'However', 'In spite of'], correct: 0, tenseName: 'although',
            explanation: 'Далі ціле речення (the build was green) → Although. Despite / in spite of — тільки з іменником або -ing.', visualHint: 'Although + S + V'
        },
        {
            id: 3, type: 'contrast', tricky: true, category: 'although vs despite',
            context: 'Пояснюєш, як встиг на стендап у годину пік.',
            sentence: '___ the heavy traffic, I arrived on time.',
            translation: 'Незважаючи на затори, я приїхав вчасно.',
            options: ['Despite', 'Although', 'However', 'Even though'], correct: 0, tenseName: 'despite',
            explanation: 'Далі іменник без дієслова (the heavy traffic) → Despite.', visualHint: 'Despite + noun'
        },
        {
            id: 4, type: 'contrast', tricky: false, category: 'whereas',
            context: 'На співбесіді порівнюєш себе з колегою.',
            sentence: 'I prefer exploratory testing, ___ my colleague loves automation.',
            translation: 'Я віддаю перевагу дослідницькому тестуванню, тоді як колега любить автоматизацію.',
            options: ['whereas', 'despite', 'so', 'because of'], correct: 0, tenseName: 'whereas',
            explanation: 'Порівняння двох людей → whereas (або while).', visualHint: 'Я ↔ колега → whereas'
        },
        {
            id: 5, type: 'contrast', tricky: true, category: 'but vs however',
            context: 'Пишеш у чат, що втомився, але допрацюєш.',
            sentence: 'I\'m exhausted, ___ I\'ll finish the report tonight.',
            translation: 'Я виснажений, але допишу звіт сьогодні.',
            options: ['but', 'however', 'despite', 'because'], correct: 0, tenseName: 'but',
            explanation: 'Дві частини одного речення через кому → but. However після коми між двома реченнями — помилка.', visualHint: 'A, but B.'
        },
        {
            id: 6, type: 'contrast', tricky: true, category: 'in spite of',
            context: 'Хвалиш нову колегу на ретро.',
            sentence: '___ being a junior, she found the most critical bug.',
            translation: 'Незважаючи на те, що вона джуніор, вона знайшла найкритичніший баг.',
            options: ['In spite of', 'Although', 'However', 'Even though'], correct: 0, tenseName: 'in spite of',
            explanation: 'Далі V-ing (being) → In spite of / Despite. Although потребує підмета: «Although she is a junior».', visualHint: 'In spite of + V-ing'
        },
        {
            id: 7, type: 'cause', tricky: true, category: 'because vs because of',
            context: 'Пояснюєш клієнту, чому реліз перенесли.',
            sentence: 'The release was delayed ___ a critical bug.',
            translation: 'Реліз відклали через критичний баг.',
            options: ['because of', 'because', 'so', 'therefore'], correct: 0, tenseName: 'because of',
            explanation: 'Далі іменник (a critical bug) → because of.', visualHint: 'because of + noun'
        },
        {
            id: 8, type: 'cause', tricky: false, category: 'because',
            context: 'Друг питає, чому ти вчора сидів допізна.',
            sentence: 'I stayed late ___ the deadline was the next day.',
            translation: 'Я сидів допізна, бо дедлайн був наступного дня.',
            options: ['because', 'because of', 'due to', 'despite'], correct: 0, tenseName: 'because',
            explanation: 'Далі речення з дієсловом (the deadline was) → because.', visualHint: 'because + S + V'
        },
        {
            id: 9, type: 'cause', tricky: false, category: 'so',
            context: 'На стендапі розповідаєш, чому вчора не було прогресу.',
            sentence: 'The server was down, ___ we couldn\'t test anything.',
            translation: 'Сервер лежав, тож ми не могли нічого тестувати.',
            options: ['so', 'because', 'although', 'despite'], correct: 0, tenseName: 'so',
            explanation: 'Друга частина — наслідок → so. Because вказував би на причину.', visualHint: 'Причина, so наслідок'
        },
        {
            id: 10, type: 'cause', tricky: false, category: 'as a result',
            context: 'Пишеш пост-мортем після інциденту.',
            sentence: 'The cache was not cleared. ___, users saw outdated prices.',
            translation: 'Кеш не очистили. У результаті користувачі бачили застарілі ціни.',
            options: ['As a result', 'Because', 'Due to', 'Although'], correct: 0, tenseName: 'As a result,',
            explanation: 'Формальний наслідок на початку нового речення → As a result, (або Therefore,).', visualHint: 'A. As a result, B.'
        },
        {
            id: 11, type: 'cause', tricky: false, category: 'due to',
            context: 'Оголошення в аеропорту.',
            sentence: 'The flight has been cancelled ___ bad weather.',
            translation: 'Рейс скасовано через погану погоду.',
            options: ['due to', 'because', 'so', 'although'], correct: 0, tenseName: 'due to',
            explanation: 'Офіційне «через» + іменник → due to.', visualHint: 'due to + noun'
        },
        {
            id: 12, type: 'cause', tricky: true, category: 'since = оскільки',
            context: 'Колега якраз підійшов до твого столу.',
            sentence: '___ you\'re already here, can you help me with this test?',
            translation: 'Оскільки ти вже тут, допоможеш мені з цим тестом?',
            options: ['Since', 'Despite', 'However', 'Because of'], correct: 0, tenseName: 'since',
            explanation: 'Since тут — «оскільки» (очевидна причина), не «відтоді». Because of не підходить — далі речення.', visualHint: 'Since + S + V = оскільки'
        },
        {
            id: 13, type: 'addition', tricky: false, category: 'moreover',
            context: 'Пишеш відгук про новий інструмент для команди.',
            sentence: 'The tool is fast. ___, it\'s very easy to set up.',
            translation: 'Інструмент швидкий. Крім того, його дуже легко налаштувати.',
            options: ['Moreover', 'However', 'Therefore', 'Although'], correct: 0, tenseName: 'Moreover,',
            explanation: 'Додаємо ще один плюс → Moreover / In addition.', visualHint: '+ ще аргумент → Moreover,'
        },
        {
            id: 14, type: 'addition', tricky: true, category: 'also vs too',
            context: 'Розповідаєш про мови, якими володієш.',
            sentence: 'I speak English, and I can read German ___.',
            translation: 'Я говорю англійською, а ще можу читати німецькою.',
            options: ['as well', 'also', 'moreover', 'besides'], correct: 0, tenseName: 'as well',
            explanation: 'Наприкінці речення → too / as well. Also ставимо перед дієсловом: «I can also read German».', visualHint: '… в кінці → as well / too'
        },
        {
            id: 15, type: 'addition', tricky: false, category: 'besides',
            context: 'Друзі кличуть гуляти в п\'ятницю ввечері.',
            sentence: 'I don\'t want to go out — it\'s raining. ___, I\'m too tired.',
            translation: 'Не хочу нікуди йти — дощить. Та й я надто втомився.',
            options: ['Besides', 'Despite', 'However', 'Therefore'], correct: 0, tenseName: 'Besides,',
            explanation: 'Ще одна причина в розмові → Besides.', visualHint: '+ ще причина → Besides,'
        },
        {
            id: 16, type: 'addition', tricky: false, category: 'also',
            context: 'Плануєш потреби команди на наступний квартал.',
            sentence: 'We need more testers. We ___ need better test data.',
            translation: 'Нам потрібно більше тестувальників. Також потрібні кращі тестові дані.',
            options: ['also', 'too', 'as well', 'moreover'], correct: 0, tenseName: 'also',
            explanation: 'Перед основним дієсловом (need) → also. Too / as well стоять у кінці.', visualHint: 'S + also + V'
        },
        {
            id: 17, type: 'addition', tricky: false, category: 'in order to',
            context: 'Розповідаєш, на що відкладаєш гроші.',
            sentence: 'I\'m saving money ___ buy a new laptop.',
            translation: 'Я відкладаю гроші, щоб купити новий ноутбук.',
            options: ['in order to', 'so that', 'for', 'because'], correct: 0, tenseName: 'in order to',
            explanation: 'Мета + інфінітив (buy) → (in order) to. «For buy» — помилка.', visualHint: 'in order to + V'
        },
        {
            id: 18, type: 'addition', tricky: true, category: 'so that',
            context: 'Навчаєш новачка писати баг-репорти.',
            sentence: 'Write clear steps ___ anyone can reproduce the bug.',
            translation: 'Пиши чіткі кроки, щоб будь-хто міг відтворити баг.',
            options: ['so that', 'in order to', 'because', 'such as'], correct: 0, tenseName: 'so that',
            explanation: 'Далі речення з новим підметом (anyone can) → so that. In order to потребує інфінітива.', visualHint: 'so that + S + can'
        },
        {
            id: 19, type: 'addition', tricky: true, category: 'such as',
            context: 'Описуєш тестове покриття в документації.',
            sentence: 'We test on major browsers ___ Chrome, Safari and Firefox.',
            translation: 'Ми тестуємо в основних браузерах, як-от Chrome, Safari та Firefox.',
            options: ['such as', 'for example,', 'in other words', 'as a result'], correct: 0, tenseName: 'such as',
            explanation: 'Перед списком іменників всередині речення → such as.', visualHint: 'noun + such as + list'
        },
        {
            id: 20, type: 'addition', tricky: false, category: 'otherwise',
            context: 'Нагадуєш колезі, поки ноутбук ось-ось розрядиться.',
            sentence: 'Save your work now, ___ you might lose it.',
            translation: 'Збережи роботу зараз, інакше можеш її втратити.',
            options: ['otherwise', 'unless', 'however', 'although'], correct: 0, tenseName: 'otherwise',
            explanation: 'Інакше (якщо не зробиш) → otherwise.', visualHint: 'Do A, otherwise B.'
        },
        {
            id: 21, type: 'grammar', tricky: true, category: 'despite + V-ing',
            context: 'Розповідаєш, як колега провела регрес попри втому.',
            sentence: 'Despite ___ tired, she finished the regression.',
            translation: 'Попри втому, вона завершила регресію.',
            options: ['being', 'she was', 'be', 'to be'], correct: 0, tenseName: 'despite + V-ing',
            explanation: 'Після despite — іменник або V-ing → being. «Despite she was» — помилка.', visualHint: 'Despite + V-ing'
        },
        {
            id: 22, type: 'grammar', tricky: true, category: 'although + clause',
            context: 'Підбиваєш підсумки складного спринту.',
            sentence: 'Although ___, the team released on time.',
            translation: 'Хоча дедлайн був жорсткий, команда зарелізилась вчасно.',
            options: ['the deadline was tight', 'the tight deadline', 'of the tight deadline', 'being tight deadline'], correct: 0, tenseName: 'although + S + V',
            explanation: 'Після although — повне речення з підметом і дієсловом.', visualHint: 'Although + S + V'
        },
        {
            id: 23, type: 'grammar', tricky: false, category: 'in spite of',
            context: 'Згадуєш корпоратив на природі.',
            sentence: 'In spite ___ the rain, we had a great time.',
            translation: 'Попри дощ, ми чудово провели час.',
            options: ['of', 'that', 'to', 'from'], correct: 0, tenseName: 'in spite of',
            explanation: 'Стала фраза: in spite OF. А от despite — без of.', visualHint: 'in spite of = despite'
        },
        {
            id: 24, type: 'grammar', tricky: true, category: 'unless',
            context: 'Пояснюєш новачку правило релізів.',
            sentence: 'We don\'t release ___ all critical tests pass.',
            translation: 'Ми не релізимо, якщо не пройдуть усі критичні тести.',
            options: ['unless', 'if', 'otherwise', 'despite'], correct: 0, tenseName: 'unless',
            explanation: 'Unless = if … not. «If all tests pass» змінило б зміст на протилежний.', visualHint: 'unless = if not'
        }
    ];

    // -------------------------------------------------------------
    // 4. WRITE IT YOURSELF: recall the connector from its Ukrainian meaning
    // -------------------------------------------------------------
    const WRITE_TASKS = [
        {
            id: 'w1', category: 'however', context: 'Статус-апдейт у робочий чат.',
            sentence: 'The fix is ready. ___, we still need to test it on iOS.', verb: 'однак',
            translation: 'Виправлення готове. Однак його ще треба протестувати на iOS.',
            answers: ['however'], hint: 'Формальне «але» на початку речення.',
            explanation: 'Протиставлення на початку нового речення → However,'
        },
        {
            id: 'w2', category: 'although', context: 'Розповідаєш про співбесіду.',
            sentence: '___ I was nervous, the interview went well.', verb: 'хоча',
            translation: 'Хоча я нервувався, співбесіда пройшла добре.',
            answers: ['although', 'even though', 'though'], hint: 'Далі ціле речення: I was nervous.',
            explanation: 'Хоча + речення → Although (або Even though / Though).'
        },
        {
            id: 'w3', category: 'despite', context: 'Хвалиш команду після важкого тижня.',
            sentence: '___ the tight deadline, we delivered everything.', verb: 'незважаючи на',
            translation: 'Незважаючи на жорсткий дедлайн, ми все здали.',
            answers: ['despite', 'in spite of'], hint: 'Далі іменник — значить, не although.',
            explanation: 'Незважаючи на + іменник → Despite (або In spite of).'
        },
        {
            id: 'w4', category: 'because of', context: 'Пишеш керівнику, чому запізнюєшся.',
            sentence: 'I\'ll be late ___ the traffic.', verb: 'через',
            translation: 'Я запізнюся через затори.',
            answers: ['because of', 'due to'], hint: 'Далі іменник, не речення.',
            explanation: 'Через + іменник → because of (або due to).'
        },
        {
            id: 'w5', category: 'because', context: 'Пояснюєш, чому тест вимкнули.',
            sentence: 'We skipped this test ___ it was flaky.', verb: 'тому що',
            translation: 'Ми пропустили цей тест, тому що він був нестабільний.',
            answers: ['because', 'as', 'since'], hint: 'Далі речення: it was flaky.',
            explanation: 'Причина + речення → because (або as / since).'
        },
        {
            id: 'w6', category: 'so', context: 'Пишеш у чат, що інтернет пропав.',
            sentence: 'My internet is down, ___ I\'ll join the call from my phone.', verb: 'тож',
            translation: 'У мене пропав інтернет, тож я приєднаюся до дзвінка з телефона.',
            answers: ['so'], hint: 'Розмовне «тому», через кому.',
            explanation: 'Наслідок у розмові → so.'
        },
        {
            id: 'w7', category: 'therefore', context: 'Пишеш формальний звіт про тестування.',
            sentence: 'Two critical bugs remain open. ___, we do not recommend the release.', verb: 'тому',
            translation: 'Два критичні баги досі відкриті. Тому ми не рекомендуємо реліз.',
            answers: ['therefore', 'as a result', 'consequently'], hint: 'Формальне «тому» на початку речення.',
            explanation: 'Висновок у звіті → Therefore, (або As a result,).'
        },
        {
            id: 'w8', category: 'whereas', context: 'Порівнюєш два підходи на воркшопі.',
            sentence: 'Unit tests are fast, ___ end-to-end tests are slow.', verb: 'тоді як',
            translation: 'Юніт-тести швидкі, тоді як end-to-end тести повільні.',
            answers: ['whereas', 'while'], hint: 'Порівняння двох речей.',
            explanation: 'Порівняння → whereas (або while).'
        },
        {
            id: 'w9', category: 'in addition', context: 'Пишеш супровідний лист до резюме.',
            sentence: 'I have five years of manual testing experience. ___, I write Playwright tests.', verb: 'крім того',
            translation: 'Маю п\'ять років досвіду ручного тестування. Крім того, пишу тести на Playwright.',
            answers: ['in addition', 'moreover', 'furthermore', 'also'], hint: 'Формальне «крім того» на початку речення.',
            explanation: 'Додаємо аргумент → In addition, (або Moreover,).'
        },
        {
            id: 'w10', category: 'also', context: 'Знайомишся з новою командою.',
            sentence: 'I test web apps. I ___ test mobile apps.', verb: 'також',
            translation: 'Я тестую веб-застосунки. Також тестую мобільні.',
            answers: ['also'], hint: 'Перед дієсловом, не в кінці.',
            explanation: 'Перед основним дієсловом → also.'
        },
        {
            id: 'w11', category: 'too', context: 'Колега каже, що любить каву. Ти — теж.',
            sentence: 'I love coffee ___!', verb: 'теж',
            translation: 'Я теж люблю каву!',
            answers: ['too', 'as well'], hint: 'В кінці речення.',
            explanation: 'Наприкінці речення → too (або as well).'
        },
        {
            id: 'w12', category: 'so that', context: 'Пояснюєш, навіщо додав скриншоти до тікета.',
            sentence: 'I added screenshots ___ developers can see the problem.', verb: 'щоб',
            translation: 'Я додав скриншоти, щоб розробники бачили проблему.',
            answers: ['so that', 'so'], hint: 'Далі речення з новим підметом (developers can…).',
            explanation: 'Мета + речення з іншим підметом → so that.'
        },
        {
            id: 'w13', category: 'in order to', context: 'Розповідаєш, чому прийшов у офіс раніше.',
            sentence: 'I came early ___ set up the demo.', verb: 'щоб',
            translation: 'Я прийшов раніше, щоб налаштувати демо.',
            answers: ['in order to', 'to'], hint: 'Далі інфінітив (set up).',
            explanation: 'Мета + дієслово → (in order) to.'
        },
        {
            id: 'w14', category: 'such as', context: 'Описуєш свій стек у профілі LinkedIn.',
            sentence: 'I use tools ___ Postman, Jira and Playwright.', verb: 'як-от',
            translation: 'Я користуюся такими інструментами, як Postman, Jira і Playwright.',
            answers: ['such as', 'like'], hint: 'Перед списком іменників.',
            explanation: 'Приклади-іменники всередині речення → such as (розмовно — like).'
        },
        {
            id: 'w15', category: 'unless', context: 'Пояснюєш правило злиття гілок.',
            sentence: 'Don\'t merge the PR ___ CI is green.', verb: 'якщо не',
            translation: 'Не мерджи PR, якщо CI не зелений.',
            answers: ['unless'], hint: 'Одне слово = if … not.',
            explanation: 'Умова «якщо не» → unless.'
        },
        {
            id: 'w16', category: 'in other words', context: 'Пояснюєш клієнту технічний статус простими словами.',
            sentence: 'The build is unstable. ___, we can\'t release today.', verb: 'іншими словами',
            translation: 'Збірка нестабільна. Іншими словами, сьогодні релізу не буде.',
            answers: ['in other words', 'that is'], hint: 'Перефразувати простіше.',
            explanation: 'Пояснити простіше → In other words,'
        }
    ];

    EP.registerTopic({
        id: 'connectors',
        title: 'Connectors',
        brand: { main: 'Connectors', accent: 'but · so · despite' },
        subtitle: 'Слова-зв\'язки: щоб мова звучала логічно й зв\'язно',
        footerTip: 'Порада: сполучник + речення (<b>although</b> it rained), прийменник + іменник (<b>despite</b> the rain). У звітах — <b>however / therefore</b>, у чаті — <b>but / so</b>.',
        modules: ['overview', 'versus', 'trainer', 'write'],

        overview: {
            tabLabel: '🧭 Карта',
            intro: {
                label: '💡 Головне — що йде після зв\'язки',
                visual: [BUT_HOWEVER, ALTHOUGH_DESPITE],
                html: [
                    'Коннектори показують логіку: протиставлення, причину, додавання, мету.',
                    'Помилка зазвичай не у виборі слова, а в тому, що стоїть <b>після</b> нього: речення, іменник чи кома й нове речення.',
                    patternsHtml,
                    'І ще стиль: <i>but / so</i> — для розмови, <i>however / therefore</i> — для листів і звітів.'
                ]
            },
            columns: [
                { id: 'contrast', label: 'КОНТРАСТ', hint: 'але, хоча, незважаючи на', tone: 'emerald' },
                { id: 'cause', label: 'ПРИЧИНА → НАСЛІДОК', hint: 'бо, через, тож, тому', tone: 'violet' },
                { id: 'addition', label: 'ДОДАВАННЯ', hint: 'також, крім того, та й', tone: 'sky' },
                { id: 'purpose', label: 'МЕТА · ПРИКЛАД · УМОВА', hint: 'щоб, наприклад, інакше, іншими словами', tone: 'amber' }
            ],
            items: ITEMS
        },

        versus: {
            tabLabel: '⚔️ Битва',
            title: '⚔️ Битва зв\'язок: схожі за змістом, різні за формою',
            description: 'Обери пару і подивись, що змінює вибір: граматика після слова чи стиль.',
            pairs: VERSUS_PAIRS
        },

        trainer: {
            tabLabel: '🎯 Тренажер',
            filters: [
                { id: 'contrast', label: 'Контраст', match: { type: 'contrast' } },
                { id: 'cause', label: 'Причина й наслідок', match: { type: 'cause' } },
                { id: 'addition', label: 'Додавання, мета, приклад', match: { type: 'addition' } },
                { id: 'grammar', label: 'Що йде після', match: { type: 'grammar' } },
                { id: 'tricky', label: '🔥 Складні випадки', match: { tricky: true } }
            ],
            questions: QUESTIONS_DB
        },

        write: {
            tabLabel: '✍️ Написати',
            intro: {
                label: '✍️ Згадай зв\'язку сам',
                html: [
                    'У дужках — значення українською. Впиши англійську зв\'язку, яка підходить і за змістом, і за граматикою (що йде після неї).',
                    'Наприклад: <i>(незважаючи на)</i> the rain → <b>despite</b>.',
                    'Великі літери й розділові знаки можна не ставити.'
                ]
            },
            tasks: WRITE_TASKS
        }
    });
})();
