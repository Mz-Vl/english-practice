/**
 * Topic: Reported Speech (retelling what someone said, asked or told you to do).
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

    const r = text => `<span class="${HL}">${text}</span>`;
    const L = text => `<mark class="${MARK_LEFT}">${text}</mark>`;
    const R = text => `<mark class="${MARK_RIGHT}">${text}</mark>`;

    const ROW = 'flex items-center gap-2';
    const PILL = 'px-2 py-0.5 rounded-md font-mono';
    const shiftHtml = `
        <div class="mt-3 grid gap-1 sm:grid-cols-2 text-xs" data-testid="backshift-table">
            <div class="${ROW}"><span class="${PILL} bg-slate-100 dark:bg-slate-800">am / is / do</span>→<span class="${PILL} bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200">was / did</span></div>
            <div class="${ROW}"><span class="${PILL} bg-slate-100 dark:bg-slate-800">is doing</span>→<span class="${PILL} bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200">was doing</span></div>
            <div class="${ROW}"><span class="${PILL} bg-slate-100 dark:bg-slate-800">did / have done</span>→<span class="${PILL} bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200">had done</span></div>
            <div class="${ROW}"><span class="${PILL} bg-slate-100 dark:bg-slate-800">will / can / may</span>→<span class="${PILL} bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200">would / could / might</span></div>
        </div>`;

    // Memory pictures (rendered by assets/js/core/visuals.js).
    const tl = (title, marks, caption) => ({ type: 'timeline', title, marks, caption });
    const tr = (title, fromLabel, from, toLabel, to, caption) => ({ type: 'transform', title, fromLabel, from, toLabel, to, caption });
    /** A word of a transform: same `k` in both sentences = the same word moving. */
    const T = (t, k, hl) => ({ t, k: k || t, hl: !!hl });
    const at = (scale, active, caption) => Object.assign({}, scale, { active }, caption ? { caption } : {});

    const rs = (title, from, to, caption) => tr(title, 'Пряма мова', from, 'Переказ', to, caption);
    const BACKSHIFT = rs('Крок назад у часі', [T('"I'), T('am', 'v', true), T('tired."', 't')],
        [T('She said', 'said', true), T('she', '"I'), T('was', 'v', true), T('tired.', 't')],
        'Слова сказані в минулому — і час робить крок назад: am → was.');
    const WH_ORDER = rs('Питання стає звичайним реченням', [T('"Where', 'where'), T('do', 'do', true), T('you', 'you'), T('live?"', 'live')],
        [T('He asked', 'asked'), T('where', 'where'), T('I', 'you'), T('lived.', 'live', true)],
        'Допоміжне do зникає, порядок слів — як у звичайному реченні.');
    const POLITE_Q = tr('Ввічливе питання: дієслово йде в кінець', 'Пряме питання', [T('Where', 'where'), T('is', 'is', true), T('the station?', 'st')],
        'Ввічливо', [T('Could you tell me', 'c'), T('where', 'where'), T('the station', 'st'), T('is?', 'is', true)]);

    // -------------------------------------------------------------
    // 1. OVERVIEW: grouped by what is being reported
    // -------------------------------------------------------------
    const ITEMS = [
        {
            id: 'present_to_past', column: 'backshift',
            visual: rs('Present → Past', [T('"I'), T('work', 'v', true), T('from home."', 'h')], [T('He said', 's'), T('he', '"I'), T('worked', 'v', true), T('from home.', 'h')]),
            name: 'Present → Past', short: 'am / is / do → was / did',
            flow: [{ label: 'Пряма', value: '"I\'m tired."' }, { label: 'Непряма', value: 'She said she was tired.' }],
            formula: [
                { label: 'Simple', value: 'am / is / are → was / were · work → worked' },
                { label: 'Continuous', value: 'is working → was working' }
            ],
            essence: 'Якщо said / told у минулому, час переказаних слів зсувається на крок назад.',
            nuance: 'Це «зсув часів» (backshift). Не забувай змінити й займенник: I → she, my → her.',
            markers: ['said (that)', 'told me (that)', 'was / were', 'was doing'],
            scenarioTag: 'Стендап',
            exampleEn: `“I'm fixing the login bug.” → Max said he ${r('was fixing')} the login bug.`,
            exampleUa: '«Я лагоджу баг логіну». → Макс сказав, що лагодить баг логіну.',
            exampleWhy: 'is fixing → was fixing.'
        },
        {
            id: 'past_to_past_perfect', column: 'backshift',
            visual: rs('Past → Past Perfect', [T('"I'), T('finished', 'v', true), T('it."', 'o')], [T('She said', 's'), T('she', '"I'), T('had finished', 'v', true), T('it.', 'o')]),
            name: 'Past / Present Perfect → Past Perfect', short: 'did / have done → had done',
            flow: [{ label: 'Пряма', value: '"I found it." / "I\'ve found it."' }, { label: 'Непряма', value: 'had found' }],
            formula: [
                { label: 'Past Simple', value: 'found → had found' },
                { label: 'Present Perfect', value: 'have found → had found' }
            ],
            essence: 'Обидва минулі часи у переказі зазвичай стають Past Perfect.',
            nuance: 'У розмові Past Simple часто лишають без змін: «She said she found it» — теж нормально.',
            markers: ['had done', 'had been', 'had seen'],
            scenarioTag: 'Дебаг',
            exampleEn: `“I've found the root cause.” → She told me she ${r('had found')} the root cause.`,
            exampleUa: '«Я знайшла причину». → Вона сказала, що знайшла причину.',
            exampleWhy: 'have found → had found.'
        },
        {
            id: 'modals_shift', column: 'backshift',
            visual: rs('will → would', [T('"I'), T('will', 'v', true), T('help."', 'h')], [T('He said', 's'), T('he', '"I'), T('would', 'v', true), T('help.', 'h')]),
            name: 'will / can / may → would / could / might', short: 'Модальні',
            flow: [{ label: 'will', value: '→ would' }, { label: 'can / may', value: '→ could / might' }],
            formula: [
                { label: 'Зсуваються', value: 'will → would · can → could · may → might · must → had to' },
                { label: 'Не змінюються', value: 'would, could, should, might' }
            ],
            essence: 'Модальні теж роблять крок назад; ті, що вже «минулі», — не змінюються.',
            nuance: '«I\'ll send it» → He said he would send it. «You should rest» → She said I should rest (без змін).',
            markers: ['would', 'could', 'might', 'had to'],
            scenarioTag: 'Обіцянка',
            exampleEn: `“I'll send the report tomorrow.” → He said he ${r('would send')} the report the next day.`,
            exampleUa: '«Я надішлю звіт завтра». → Він сказав, що надішле звіт наступного дня.',
            exampleWhy: 'will → would, tomorrow → the next day.'
        },
        {
            id: 'no_backshift', column: 'backshift',
            name: 'Коли НЕ зсувати час', short: 'says / досі правда',
            flow: [{ label: 'says', value: 'теперішнє — без зсуву' }, { label: 'Факт', value: 'досі правда — можна без зсуву' }],
            formula: [
                { label: 'says', value: 'He says he is busy.' },
                { label: 'Досі правда', value: 'She said she works in QA. (і досі працює)' }
            ],
            essence: 'Зсув потрібен, коли переказуєш у минулому про минулу ситуацію.',
            nuance: 'Якщо дієслово переказу says / tells або факт досі правдивий, можна лишити теперішній час. Це не помилка.',
            markers: ['says', 'tells me', 'still true', 'facts'],
            scenarioTag: 'Чат',
            exampleEn: `The client ${r('says')} the app ${r('is')} slow on Android.`,
            exampleUa: 'Клієнт каже, що застосунок повільний на Android.',
            exampleWhy: 'says (теперішнє) → без зсуву.'
        },
        {
            id: 'yes_no_questions', column: 'questions',
            visual: rs('Так / ні питання → if', [T('"Are', 'v'), T('you', 'you'), T('ready?"', 'r')], [T('She asked', 's'), T('if', 'if', true), T('I', 'you'), T('was', 'v', true), T('ready.', 'r')]),
            name: 'Так / ні питання → if / whether', short: 'asked if…',
            flow: [{ label: 'Пряма', value: '"Do you like it?"' }, { label: 'Непряма', value: 'asked if I liked it' }],
            formula: [
                { label: 'Форма', value: 'asked (me) + if / whether + S + V' },
                { label: 'Без', value: 'do / did і знака питання' }
            ],
            essence: 'Питання без питального слова переказуємо через if або whether.',
            nuance: 'Do / does / did зникають, порядок слів — як у ствердженні: «He asked if I was ready» (не «was I ready»).',
            markers: ['asked if', 'asked whether', 'wanted to know if'],
            scenarioTag: 'Співбесіда',
            exampleEn: `“Do you have automation experience?” → She asked ${r('if I had')} automation experience.`,
            exampleUa: '«У вас є досвід автоматизації?» → Вона спитала, чи є в мене досвід автоматизації.',
            exampleWhy: 'Питання так / ні → if + звичайний порядок.'
        },
        {
            id: 'wh_questions', column: 'questions',
            visual: WH_ORDER,
            name: 'Wh-питання → звичайний порядок', short: 'asked where I lived',
            flow: [{ label: 'Пряма', value: '"Where do you live?"' }, { label: 'Непряма', value: 'asked where I lived' }],
            formula: [
                { label: 'Форма', value: 'asked + wh-слово + S + V' },
                { label: 'Не', value: 'asked where did I live ✗' }
            ],
            essence: 'Питальне слово лишається, але порядок слів стає як у ствердженні.',
            nuance: 'Найчастіша помилка — залишити питальний порядок: «He asked what was I doing» ✗ → «what I was doing» ✓.',
            markers: ['asked where', 'asked what', 'asked how', 'asked why'],
            scenarioTag: 'Знайомство',
            exampleEn: `“What are you working on?” → He asked what ${r('I was working')} on.`,
            exampleUa: '«Над чим ти працюєш?» → Він спитав, над чим я працюю.',
            exampleWhy: 'Wh-слово + підмет + дієслово.'
        },
        {
            id: 'indirect_questions', column: 'questions',
            visual: POLITE_Q,
            name: 'Ввічливі непрямі питання', short: 'Could you tell me where…?',
            flow: [{ label: 'Пряме', value: 'Where is the room?' }, { label: 'Ввічливо', value: 'Could you tell me where the room is?' }],
            formula: [
                { label: 'Початок', value: 'Could you tell me… · Do you know… · I wonder…' },
                { label: 'Далі', value: 'wh / if + S + V (без інверсії)' }
            ],
            essence: 'Та сама граматика працює для ввічливих питань «тут і зараз».',
            nuance: 'Без зсуву часу, але порядок — як у ствердженні: «Do you know when the release is?» (не «when is the release»).',
            markers: ['Could you tell me', 'Do you know', 'I wonder', 'Any idea'],
            scenarioTag: 'Офіс',
            exampleEn: `Could you tell me ${r('where the meeting room is')}?`,
            exampleUa: 'Не підкажете, де переговорна?',
            exampleWhy: 'Вбудоване питання → where + S + is.'
        },
        {
            id: 'tell_to', column: 'commands',
            visual: rs('Прохання → told me to', [T('"Please'), T('wait."', 'w')], [T('She told me', 'tm', true), T('to wait.', 'w', true)]),
            name: 'Накази й прохання → to + V', short: 'told / asked me to…',
            flow: [{ label: 'Наказ', value: 'told sb to do' }, { label: 'Прохання', value: 'asked sb to do' }],
            formula: [
                { label: 'Наказ', value: '"Restart the server." → He told me to restart the server.' },
                { label: 'Прохання', value: '"Please review my PR." → She asked me to review her PR.' }
            ],
            essence: 'Накази й прохання переказуємо інфінітивом: told / asked + кому + to + V.',
            nuance: 'Тут немає зсуву часів: інфінітив не змінюється. Please зникає — його «з\'їдає» asked.',
            markers: ['told me to', 'asked me to', 'wanted me to'],
            scenarioTag: 'Тімлід',
            exampleEn: `“Please review my PR.” → She ${r('asked me to review')} her PR.`,
            exampleUa: '«Переглянь, будь ласка, мій PR». → Вона попросила мене переглянути її PR.',
            exampleWhy: 'Прохання → asked + me + to + V.'
        },
        {
            id: 'not_to', column: 'commands',
            name: 'Заборони → not to + V', short: 'told me not to…',
            flow: [{ label: 'Пряма', value: '"Don\'t push to main!"' }, { label: 'Непряма', value: 'told us not to push' }],
            formula: [
                { label: 'Форма', value: 'told / asked + sb + not to + V' },
                { label: 'Не', value: 'told me don\'t ✗ · told me to not ✗ (розм.)' }
            ],
            essence: 'Заборону переказуємо через not to.',
            nuance: 'Not стоїть перед to: «not to push». «Told me don\'t push» — калька з прямої мови.',
            markers: ['told me not to', 'asked us not to', 'warned me not to'],
            scenarioTag: 'Правила репо',
            exampleEn: `“Don't push to main!” → The lead ${r('told us not to push')} to main.`,
            exampleUa: '«Не пуште в main!» → Лід сказав нам не пушити в main.',
            exampleWhy: 'Заборона → not to + V.'
        },
        {
            id: 'reporting_verbs', column: 'commands',
            name: 'Дієслова переказу', short: 'suggest, advise, promise, refuse…',
            flow: [{ label: 'Замість said', value: 'точніше дієслово' }, { label: 'Форми', value: 'різні!' }],
            formula: [
                { label: '+ to V', value: 'promise / refuse / agree / offer to do · advise / remind / warn sb to do' },
                { label: '+ V-ing', value: 'suggest / recommend doing · apologise for doing · admit doing' }
            ],
            essence: 'Замість вічного said обирай дієслово, яке передає намір: порадив, пообіцяв, відмовився.',
            nuance: 'Suggest — НЕ «suggest me to»: «He suggested taking a break» або «suggested that we take a break».',
            markers: ['suggested taking', 'advised me to', 'promised to', 'refused to', 'apologised for'],
            scenarioTag: 'Звіт про мітинг',
            exampleEn: `“Let's take a break.” → She ${r('suggested taking')} a break.`,
            exampleUa: '«Зробімо перерву». → Вона запропонувала зробити перерву.',
            exampleWhy: 'suggest + V-ing.'
        },
        {
            id: 'say_tell', column: 'changes',
            name: 'say vs tell', short: 'say (that) · tell sb (that)',
            flow: [{ label: 'say', value: 'без людини' }, { label: 'tell', value: '+ людина одразу' }],
            formula: [
                { label: 'say', value: 'She said (that) she was busy. · said to me' },
                { label: 'tell', value: 'She told me (that) she was busy.' }
            ],
            essence: 'Tell завжди з людиною одразу після дієслова, say — без неї.',
            nuance: '«She said me» ✗, «She told that» ✗. That можна пропустити: «He said he was busy».',
            markers: ['said that', 'told me that', 'said to me'],
            scenarioTag: 'Плітки на кухні',
            exampleEn: `She ${r('told me')} that the build was broken.`,
            exampleUa: 'Вона сказала мені, що збірка зламана.',
            exampleWhy: 'Є людина (me) → told.'
        },
        {
            id: 'time_words', column: 'changes',
            visual: rs('Слова часу теж зсуваються', [T('"I\'ll', 'i'), T('call you', 'c'), T('tomorrow."', 't', true)], [T('He said he would', 'i'), T('call me', 'c'), T('the next day.', 't', true)]),
            name: 'Слова часу', short: 'tomorrow → the next day',
            flow: [{ label: 'Коли', value: 'переказуєш пізніше' }, { label: 'Логіка', value: '«той» день, а не «цей»' }],
            formula: [
                { label: 'Майбутнє', value: 'tomorrow → the next day · next week → the following week' },
                { label: 'Минуле', value: 'yesterday → the day before · ago → before · now → then' }
            ],
            essence: 'Слова часу змінюються, якщо переказуєш в інший день.',
            nuance: 'Логіка, а не механіка: якщо «завтра» ще не настало й переказуєш сьогодні, «tomorrow» можна лишити.',
            markers: ['the next day', 'the day before', 'then', 'that day'],
            scenarioTag: 'Лист',
            exampleEn: `“I'll call you tomorrow.” → He said he would call me ${r('the next day')}.`,
            exampleUa: '«Я подзвоню тобі завтра». → Він сказав, що подзвонить мені наступного дня.',
            exampleWhy: 'tomorrow → the next day.'
        },
        {
            id: 'place_pronouns', column: 'changes',
            name: 'Займенники, this / here', short: 'I → he · this → that · here → there',
            flow: [{ label: 'Займенники', value: 'з погляду того, хто переказує' }, { label: 'Вказівні', value: 'this → that' }],
            formula: [
                { label: 'Займенники', value: 'I → he / she · my → his / her · we → they' },
                { label: 'Місце', value: 'this → that · here → there' }
            ],
            essence: 'Займенники змінюються з погляду того, хто переказує.',
            nuance: '«This is my laptop» → He said that it was his laptop. Here → there, якщо ти вже не там.',
            markers: ['he / she', 'his / her', 'that', 'there'],
            scenarioTag: 'Офіс',
            exampleEn: `“This is my laptop.” → He said that ${r('it was his')} laptop.`,
            exampleUa: '«Це мій ноутбук». → Він сказав, що це його ноутбук.',
            exampleWhy: 'this → it / that, my → his.'
        },
        {
            id: 'summarise', column: 'changes',
            name: 'Переказ на мітингу', short: 'Корисні фрази',
            flow: [{ label: 'Хто', value: 'клієнт, тімлід, користувач' }, { label: 'Де', value: 'стендап, звіт, лист' }],
            formula: [
                { label: 'Фрази', value: 'The client mentioned that… · She pointed out that… · He explained that…' },
                { label: 'Питання', value: 'They wanted to know whether…' }
            ],
            essence: 'У роботі переказ потрібен щодня: що сказав клієнт, що просив лід.',
            nuance: 'Mention, explain, point out, confirm, complain — звучать точніше за said і показують, що саме людина зробила.',
            markers: ['mentioned that', 'explained that', 'confirmed that', 'complained that'],
            scenarioTag: 'Стендап',
            exampleEn: `The client ${r('mentioned that')} the export was very slow.`,
            exampleUa: 'Клієнт згадав, що експорт дуже повільний.',
            exampleWhy: 'Точніше за said → mentioned that.'
        }
    ];

    // -------------------------------------------------------------
    // 2. VERSUS
    // -------------------------------------------------------------
    const VERSUS_PAIRS = [
        {
            id: 'say_vs_tell',
            title: 'said vs told',
            subtitle: 'Є людина після дієслова?',
            leftName: 'said', leftTag: 'Без людини',
            leftRule: 'Після said — одразу те, що сказали (або to + людина).',
            leftExample: `He ${L('said')} (that) he was busy.`,
            leftUa: 'Він сказав, що зайнятий.',
            rightName: 'told', rightTag: '+ людина',
            rightRule: 'Після told — обов\'язково кому.',
            rightExample: `He ${R('told me')} (that) he was busy.`,
            rightUa: 'Він сказав мені, що зайнятий.',
            lifehack: 'said me ✗ · told that ✗. Можна said TO me, але природніше — told me.'
        },
        {
            id: 'direct_vs_reported',
            visual: BACKSHIFT,
            title: 'Пряма vs непряма мова',
            subtitle: 'Що змінюється при переказі',
            leftName: 'Пряма', leftTag: 'Слова як є',
            leftRule: 'Цитата в лапках, час і займенники — як у мовця.',
            leftExample: `Anna: “${L('I am')} tired ${L('today')}.”`,
            leftUa: 'Анна: «Я сьогодні втомлена».',
            rightName: 'Непряма', rightTag: 'Переказ',
            rightRule: 'Зсув часу, нові займенники й слова часу.',
            rightExample: `Anna said ${R('she was')} tired ${R('that day')}.`,
            rightUa: 'Анна сказала, що того дня була втомлена.',
            lifehack: 'Три зміни: час (крок назад), займенник (I → she), слова часу (today → that day).'
        },
        {
            id: 'if_vs_wh',
            title: 'asked if vs asked where',
            subtitle: 'Є питальне слово?',
            leftName: 'if / whether', leftTag: 'Питання так / ні',
            leftRule: 'Немає питального слова → додаємо if.',
            leftExample: `“Are you ready?” → He asked ${L('if')} I was ready.`,
            leftUa: '«Ти готовий?» → Він спитав, чи я готовий.',
            rightName: 'where / what / why…', rightTag: 'Wh-питання',
            rightRule: 'Питальне слово лишається, if не потрібен.',
            rightExample: `“Where are you?” → He asked ${R('where')} I was.`,
            rightUa: '«Де ти?» → Він спитав, де я.',
            lifehack: 'В обох випадках порядок слів — як у ствердженні, і жодних do / did.'
        },
        {
            id: 'question_order',
            visual: POLITE_Q,
            title: 'Where do you live? vs where I lived',
            subtitle: 'Порядок слів у переказі питання',
            leftName: 'Пряме питання', leftTag: 'Інверсія + do',
            leftRule: 'Допоміжне перед підметом.',
            leftExample: `“Where ${L('do you live')}?”`,
            leftUa: '«Де ти живеш?»',
            rightName: 'Переказ', rightTag: 'Як ствердження',
            rightRule: 'Підмет перед дієсловом, do / did зникає.',
            rightExample: `She asked where ${R('I lived')}.`,
            rightUa: 'Вона спитала, де я живу.',
            lifehack: '«She asked where did I live» ✗ — найчастіша помилка. Після asked + wh-слово — ніякої інверсії.'
        },
        {
            id: 'tell_to_vs_tell_that',
            title: 'told me to vs told me that',
            subtitle: 'Наказ чи інформація?',
            leftName: 'told me to + V', leftTag: 'Наказ / порада',
            leftRule: 'Мене попросили щось ЗРОБИТИ.',
            leftExample: `He ${L('told me to restart')} the server.`,
            leftUa: 'Він сказав мені перезапустити сервер.',
            rightName: 'told me that + речення', rightTag: 'Інформація',
            rightRule: 'Мені ПОВІДОМИЛИ факт.',
            rightExample: `He ${R('told me that he had restarted')} the server.`,
            rightUa: 'Він сказав мені, що перезапустив сервер.',
            lifehack: 'Українське «сказав» покриває обидва. Англійською: зробити щось → to + V; факт → that + речення.'
        },
        {
            id: 'backshift_or_not',
            title: 'said she was vs says she is',
            subtitle: 'Коли зсувати час',
            leftName: 'said → зсув', leftTag: 'Переказ про минуле',
            leftRule: 'Дієслово переказу в минулому — зсуваємо час.',
            leftExample: `Yesterday she ${L('said she was')} busy.`,
            leftUa: 'Учора вона сказала, що зайнята.',
            rightName: 'says → без зсуву', rightTag: 'Зараз / досі правда',
            rightRule: 'Дієслово переказу в теперішньому або факт досі правдивий.',
            rightExample: `She ${R('says she is')} busy right now.`,
            rightUa: 'Вона каже, що зараз зайнята.',
            lifehack: 'Переказуєш у чаті щойно сказане — часто без зсуву. Переказуєш учорашню розмову — зсувай.'
        }
    ];

    // -------------------------------------------------------------
    // 3. TRAINER QUESTIONS (24 REAL-LIFE SITUATIONS)
    // -------------------------------------------------------------
    const QUESTIONS_DB = [
        {
            id: 1, type: 'statement', tricky: false, category: 'am → was',
            context: 'Учора після релізу Анна сказала: «I\'m exhausted».',
            sentence: 'Yesterday Anna said she ___ exhausted.',
            translation: 'Учора Анна сказала, що вона виснажена.',
            options: ['was', 'were', 'be', 'been'], correct: 0, tenseName: 'am → was',
            explanation: 'said у минулому → am зсувається в was.', visualHint: 'am → was'
        },
        {
            id: 2, type: 'statement', tricky: false, category: 'is doing → was doing',
            context: 'На понеділковому стендапі Макс сказав: «I\'m fixing the login bug».',
            sentence: 'On Monday Max said he ___ the login bug.',
            translation: 'У понеділок Макс сказав, що лагодить баг логіну.',
            options: ['was fixing', 'fixing', 'were fixing', 'fixes'], correct: 0, tenseName: 'was doing',
            explanation: 'Present Continuous → Past Continuous: was fixing.', visualHint: 'is doing → was doing'
        },
        {
            id: 3, type: 'statement', tricky: true, category: 'have done → had done',
            context: 'Колега написала тобі: «I\'ve found the root cause». Ти переказуєш лідові.',
            sentence: 'She told me she ___ the root cause.',
            translation: 'Вона сказала мені, що знайшла причину.',
            options: ['had found', 'has find', 'finds', 'was find'], correct: 0, tenseName: 'had done',
            explanation: 'Present Perfect → Past Perfect: had found.', visualHint: 'have done → had done'
        },
        {
            id: 4, type: 'statement', tricky: true, category: 'will → would',
            context: 'Минулого тижня розробник сказав: «I\'ll send the fix tomorrow».',
            sentence: 'He said he ___ the fix the next day.',
            translation: 'Він сказав, що надішле виправлення наступного дня.',
            options: ['would send', 'will send', 'sends', 'sending'], correct: 0, tenseName: 'will → would',
            explanation: 'will → would. «The next day» показує, що переказуємо пізніше.', visualHint: 'will → would'
        },
        {
            id: 5, type: 'statement', tricky: false, category: 'can → could',
            context: 'Учора колега сказала: «I can\'t join the call».',
            sentence: 'She said she ___ join the call.',
            translation: 'Вона сказала, що не зможе приєднатися до дзвінка.',
            options: ['couldn\'t', 'doesn\'t', 'wasn\'t', 'didn\'t can'], correct: 0, tenseName: 'can → could',
            explanation: 'can\'t → couldn\'t.', visualHint: 'can → could'
        },
        {
            id: 6, type: 'statement', tricky: true, category: 'must → had to',
            context: 'На мітингу менеджер сказав: «We must finish by Friday».',
            sentence: 'The manager said we ___ finish by Friday.',
            translation: 'Менеджер сказав, що ми маємо закінчити до п\'ятниці.',
            options: ['had to', 'musted', 'must to', 'had'], correct: 0, tenseName: 'must → had to',
            explanation: 'Обов\'язок must у переказі зазвичай стає had to (must теж можна лишити).', visualHint: 'must → had to'
        },
        {
            id: 7, type: 'question', tricky: false, category: 'asked if',
            context: 'HR на співбесіді спитала: «Do you like your current job?»',
            sentence: 'She asked me ___ I liked my current job.',
            translation: 'Вона спитала мене, чи подобається мені моя теперішня робота.',
            options: ['if', 'that', 'what', 'do'], correct: 0, tenseName: 'asked if',
            explanation: 'Питання так / ні → if (або whether).', visualHint: 'Yes / No → if'
        },
        {
            id: 8, type: 'question', tricky: true, category: 'Порядок слів',
            context: 'Новий колега спитав: «Where do you live?»',
            sentence: 'He asked me where ___.',
            translation: 'Він спитав мене, де я живу.',
            options: ['I lived', 'did I live', 'do I live', 'lived I'], correct: 0, tenseName: 'where I lived',
            explanation: 'Порядок як у ствердженні (I lived), без do / did.', visualHint: 'asked where + S + V'
        },
        {
            id: 9, type: 'question', tricky: true, category: 'asked whether + had done',
            context: 'Лід спитав: «Have you tested the API?»',
            sentence: 'The lead asked whether I ___ the API.',
            translation: 'Лід спитав, чи протестував я API.',
            options: ['had tested', 'had I tested', 'have I tested', 'did test'], correct: 0, tenseName: 'had done',
            explanation: 'Present Perfect → Past Perfect, порядок як у ствердженні: I had tested.', visualHint: 'whether + S + had V3'
        },
        {
            id: 10, type: 'question', tricky: false, category: 'Wh-питання',
            context: 'Ти питав координатора: «What time does the meeting start?»',
            sentence: 'I asked what time the meeting ___.',
            translation: 'Я спитав, о котрій починається зустріч.',
            options: ['started', 'did start', 'does start', 'did it start'], correct: 0, tenseName: 'what time it started',
            explanation: 'Does зникає, дієслово зсувається: started.', visualHint: 'без do / did'
        },
        {
            id: 11, type: 'question', tricky: true, category: 'Ввічливе непряме питання',
            context: 'Ти вперше в новому офісі й питаєш на ресепшені.',
            sentence: 'Could you tell me where the meeting room ___?',
            translation: 'Не підкажете, де переговорна?',
            options: ['is', 'is it', 'does', 'are'], correct: 0, tenseName: 'where it is',
            explanation: 'Вбудоване питання: підмет (the meeting room) + is. Без зсуву — питаємо про зараз.', visualHint: 'Could you tell me + where + S + V'
        },
        {
            id: 12, type: 'question', tricky: false, category: 'asked whether',
            context: 'Колеги питали: «Are you coming to the party?»',
            sentence: 'They asked ___ I was coming to the party.',
            translation: 'Вони спитали, чи прийду я на вечірку.',
            options: ['whether', 'that', 'what', 'do'], correct: 0, tenseName: 'asked whether',
            explanation: 'Питання так / ні → whether (= if).', visualHint: 'Yes / No → whether'
        },
        {
            id: 13, type: 'command', tricky: false, category: 'asked sb to',
            context: 'Колега написала: «Please review my PR».',
            sentence: 'She asked me ___ her PR.',
            translation: 'Вона попросила мене переглянути її PR.',
            options: ['to review', 'review', 'reviewing', 'that I review'], correct: 0, tenseName: 'asked sb to',
            explanation: 'Прохання → asked + sb + to + V.', visualHint: 'asked me to + V'
        },
        {
            id: 14, type: 'command', tricky: true, category: 'not to',
            context: 'Тімлід суворо сказав: «Don\'t push to main!»',
            sentence: 'The lead told us ___ to main.',
            translation: 'Лід сказав нам не пушити в main.',
            options: ['not to push', 'don\'t push', 'to not pushing', 'no push'], correct: 0, tenseName: 'told sb not to',
            explanation: 'Заборона → not to + V.', visualHint: 'told us not to + V'
        },
        {
            id: 15, type: 'command', tricky: false, category: 'told sb to',
            context: 'Девопс сказав: «Restart the server».',
            sentence: 'He told me ___ the server.',
            translation: 'Він сказав мені перезапустити сервер.',
            options: ['to restart', 'restart', 'restarting', 'that restart'], correct: 0, tenseName: 'told sb to',
            explanation: 'Наказ → told + sb + to + V.', visualHint: 'told me to + V'
        },
        {
            id: 16, type: 'command', tricky: false, category: 'advised sb to',
            context: 'Керівник сказав: «You should take a break».',
            sentence: 'My manager advised me ___ a break.',
            translation: 'Керівник порадив мені зробити перерву.',
            options: ['to take', 'take', 'taking', 'that take'], correct: 0, tenseName: 'advise sb to',
            explanation: 'advise + sb + to + V.', visualHint: 'advised me to + V'
        },
        {
            id: 17, type: 'command', tricky: true, category: 'suggest + V-ing',
            context: 'Під час довгого мітингу колега сказала: «Let\'s order pizza».',
            sentence: 'She suggested ___ pizza.',
            translation: 'Вона запропонувала замовити піцу.',
            options: ['ordering', 'to order', 'order', 'me to order'], correct: 0, tenseName: 'suggest doing',
            explanation: 'suggest + V-ing (не «suggest to do», не «suggest me to»).', visualHint: 'suggested + V-ing'
        },
        {
            id: 18, type: 'command', tricky: false, category: 'promise to',
            context: 'Друг пообіцяв: «I\'ll help you with the move».',
            sentence: 'He promised ___ me with the move.',
            translation: 'Він пообіцяв допомогти мені з переїздом.',
            options: ['to help', 'helping', 'help', 'that helping'], correct: 0, tenseName: 'promise to',
            explanation: 'promise + to + V.', visualHint: 'promised to + V'
        },
        {
            id: 19, type: 'grammar', tricky: false, category: 'say vs tell',
            context: 'Переказуєш колезі, що почув від розробника.',
            sentence: 'He ___ me that the build was broken.',
            translation: 'Він сказав мені, що збірка зламана.',
            options: ['told', 'said', 'spoke', 'talked'], correct: 0, tenseName: 'told me',
            explanation: 'Після дієслова одразу людина (me) → told.', visualHint: 'tell + sb'
        },
        {
            id: 20, type: 'grammar', tricky: true, category: 'say vs tell',
            context: 'Пояснюєш, чому колега не прийшов на обід.',
            sentence: 'He ___ that he was too busy.',
            translation: 'Він сказав, що дуже зайнятий.',
            options: ['said', 'told', 'spoke', 'talked'], correct: 0, tenseName: 'said that',
            explanation: 'Немає людини після дієслова → said. «Told that» ✗.', visualHint: 'say + (that)'
        },
        {
            id: 21, type: 'grammar', tricky: true, category: 'tomorrow → the next day',
            context: 'Минулого тижня клієнт сказав: «I\'ll call you tomorrow».',
            sentence: 'He said he would call me ___.',
            translation: 'Він сказав, що подзвонить мені наступного дня.',
            options: ['the next day', 'tomorrow', 'yesterday', 'the day before'], correct: 0, tenseName: 'the next day',
            explanation: 'Переказуємо через тиждень → tomorrow стає the next day.', visualHint: 'tomorrow → the next day'
        },
        {
            id: 22, type: 'grammar', tricky: false, category: 'yesterday → the day before',
            context: 'Тиждень тому колега розповідала: «I saw him yesterday».',
            sentence: 'She said she had seen him ___.',
            translation: 'Вона сказала, що бачила його напередодні.',
            options: ['the day before', 'yesterday', 'the next day', 'tomorrow'], correct: 0, tenseName: 'the day before',
            explanation: 'yesterday → the day before (the previous day).', visualHint: 'yesterday → the day before'
        },
        {
            id: 23, type: 'grammar', tricky: false, category: 'this → it, my → his',
            context: 'Новий колега сказав: «This is my laptop».',
            sentence: 'He said that ___ his laptop.',
            translation: 'Він сказав, що це його ноутбук.',
            options: ['it was', 'this is', 'it is mine', 'this my'], correct: 0, tenseName: 'it was',
            explanation: 'this → it / that, is → was, my → his.', visualHint: 'this is my → it was his'
        },
        {
            id: 24, type: 'grammar', tricky: true, category: 'Без зсуву: факт',
            context: 'Вчителька на уроці сказала: «Water boils at 100 degrees».',
            sentence: 'The teacher said that water ___ at 100 degrees.',
            translation: 'Вчителька сказала, що вода кипить при 100 градусах.',
            options: ['boils', 'boiling', 'boil', 'had boil'], correct: 0, tenseName: 'no backshift',
            explanation: 'Загальновідомий факт досі правдивий → час можна не зсувати (boiled теж допустимо).', visualHint: 'факт → без зсуву'
        }
    ];

    // -------------------------------------------------------------
    // 4. WRITE IT YOURSELF: report the direct speech from the situation
    // -------------------------------------------------------------
    const WRITE_TASKS = [
        {
            id: 'w1', category: 'am → was', context: 'Учора колега сказала: «I\'m tired».',
            sentence: 'She said she ___ tired.', verb: 'am',
            translation: 'Вона сказала, що втомилася.',
            answers: ['was'], hint: 'Крок назад для be.',
            explanation: 'am → was.'
        },
        {
            id: 'w2', category: 'is doing → was doing', context: 'Минулого тижня друг сказав: «I\'m working from home».',
            sentence: 'He said he ___ from home.', verb: 'am working',
            translation: 'Він сказав, що працює з дому.',
            answers: ['was working'], hint: 'Continuous лишається Continuous.',
            explanation: 'am working → was working.'
        },
        {
            id: 'w3', category: 'have done → had done', context: 'Тестувальниця повідомила: «I\'ve finished the regression».',
            sentence: 'She said she ___ the regression.', verb: 'have finished',
            translation: 'Вона сказала, що закінчила регресію.',
            answers: ['had finished'], hint: 'have → had.',
            explanation: 'have finished → had finished.'
        },
        {
            id: 'w4', category: 'will → would', context: 'Клієнт пообіцяв: «I will call you».',
            sentence: 'He said he ___ me.', verb: 'will call',
            translation: 'Він сказав, що подзвонить мені.',
            answers: ['would call'], hint: 'will → ?',
            explanation: 'will call → would call.'
        },
        {
            id: 'w5', category: 'can → could', context: 'Колега сказала: «I can help with the testing».',
            sentence: 'She said she ___ with the testing.', verb: 'can help',
            translation: 'Вона сказала, що може допомогти з тестуванням.',
            answers: ['could help'], hint: 'can → ?',
            explanation: 'can help → could help.'
        },
        {
            id: 'w6', category: 'asked if', context: 'Рекрутер спитав: «Do you speak German?»',
            sentence: 'He asked if I ___ German.', verb: 'do you speak',
            translation: 'Він спитав, чи говорю я німецькою.',
            answers: ['spoke'], hint: 'do зникає, дієслово в минулому.',
            explanation: 'Do you speak → if I spoke.'
        },
        {
            id: 'w7', category: 'Wh-питання', context: 'Менеджер спитав: «Where is the bug?»',
            sentence: 'She asked where the bug ___.', verb: 'is',
            translation: 'Вона спитала, де баг.',
            answers: ['was'], hint: 'Порядок як у ствердженні + зсув.',
            explanation: 'where is the bug → where the bug was.'
        },
        {
            id: 'w8', category: 'asked whether + had done', context: 'Сусід спитав: «Have you seen my keys?»',
            sentence: 'He asked whether I ___ his keys.', verb: 'have you seen',
            translation: 'Він спитав, чи не бачив я його ключі.',
            answers: ['had seen'], hint: 'have → had, підмет уже перед дієсловом.',
            explanation: 'Have you seen → whether I had seen.'
        },
        {
            id: 'w9', category: 'asked sb to', context: 'Розробниця написала: «Please send me the logs».',
            sentence: 'She asked me ___ her the logs.', verb: 'please send',
            translation: 'Вона попросила мене надіслати їй логи.',
            answers: ['to send'], hint: 'Прохання → інфінітив.',
            explanation: 'asked me to send.'
        },
        {
            id: 'w10', category: 'not to', context: 'Девопс попередив: «Don\'t touch the config».',
            sentence: 'He told me ___ the config.', verb: 'don\'t touch',
            translation: 'Він сказав мені не чіпати конфіг.',
            answers: ['not to touch'], hint: 'Заборона → not + to + V.',
            explanation: 'told me not to touch.'
        },
        {
            id: 'w11', category: 'say vs tell', context: 'Переказуєш новину.',
            sentence: 'She ___ me she was leaving the company.', verb: 'сказала',
            translation: 'Вона сказала мені, що йде з компанії.',
            answers: ['told'], hint: 'Після дієслова одразу me.',
            explanation: 'Є людина → told.'
        },
        {
            id: 'w12', category: 'say vs tell', context: 'Переказуєш вибачення колеги.',
            sentence: 'He ___ he was sorry for the delay.', verb: 'сказав',
            translation: 'Він сказав, що йому шкода через затримку.',
            answers: ['said'], hint: 'Людини після дієслова немає.',
            explanation: 'Без людини → said.'
        },
        {
            id: 'w13', category: 'tomorrow → the next day', context: 'Тиждень тому колега сказав: «I\'ll do it tomorrow».',
            sentence: 'He said he would do it ___.', verb: 'tomorrow',
            translation: 'Він сказав, що зробить це наступного дня.',
            answers: ['the next day', 'the following day'], hint: '«Той наступний» день.',
            explanation: 'tomorrow → the next day (the following day).'
        },
        {
            id: 'w14', category: 'yesterday → the day before', context: 'Місяць тому подруга розповідала: «I saw him yesterday».',
            sentence: 'She said she had seen him ___.', verb: 'yesterday',
            translation: 'Вона сказала, що бачила його напередодні.',
            answers: ['the day before', 'the previous day'], hint: '«Той попередній» день.',
            explanation: 'yesterday → the day before (the previous day).'
        },
        {
            id: 'w15', category: 'suggest + V-ing', context: 'Колега запропонував: «Let\'s take a break».',
            sentence: 'He suggested ___ a break.', verb: 'take',
            translation: 'Він запропонував зробити перерву.',
            answers: ['taking'], hint: 'suggest + -ing.',
            explanation: 'suggested taking.'
        },
        {
            id: 'w16', category: 'Wh-питання', context: 'Мама подзвонила й спитала: «What are you doing?»',
            sentence: 'She asked me what I ___.', verb: 'are you doing',
            translation: 'Вона спитала мене, що я роблю.',
            answers: ['was doing'], hint: 'are → was, підмет уже перед дієсловом.',
            explanation: 'What are you doing → what I was doing.'
        }
    ];

    EP.registerTopic({
        id: 'reported-speech',
        title: 'Reported Speech',
        brand: { main: 'Reported', accent: 'Speech' },
        subtitle: 'Як переказати, що сказали, спитали чи попросили',
        footerTip: 'Порада: <b>said</b> у минулому → час на крок назад. Питання → порядок як у ствердженні (<b>asked where I lived</b>). Прохання → <b>asked me to</b> + V.',
        modules: ['overview', 'versus', 'trainer', 'write'],

        overview: {
            tabLabel: '🧭 Карта',
            intro: {
                label: '💡 Переказ = крок назад у часі + погляд того, хто переказує',
                visual: BACKSHIFT,
                html: [
                    'Коли переказуєш чужі слова через <i>said / told / asked</i> у минулому, час зсувається на крок назад, займенники змінюються (<i>I → she</i>), а слова часу — на «ті» (<i>tomorrow → the next day</i>).',
                    shiftHtml,
                    'Питання стають стверджувальними за порядком слів, а прохання — інфінітивом (<i>asked me to…</i>).'
                ]
            },
            columns: [
                { id: 'backshift', label: 'ЗСУВ ЧАСІВ', hint: 'Що сказали', tone: 'emerald' },
                { id: 'questions', label: 'ПИТАННЯ', hint: 'Що спитали', tone: 'violet' },
                { id: 'commands', label: 'ПРОХАННЯ Й НАКАЗИ', hint: 'Що попросили / порадили', tone: 'sky' },
                { id: 'changes', label: 'SAY / TELL · ЧАС · ЗАЙМЕННИКИ', hint: 'Що ще змінюється', tone: 'amber' }
            ],
            items: ITEMS
        },

        versus: {
            tabLabel: '⚔️ Битва',
            title: '⚔️ Битва переказу: що змінюється, а що ні',
            description: 'Обери пару і подивись, як пряма мова перетворюється на непряму.',
            pairs: VERSUS_PAIRS
        },

        trainer: {
            tabLabel: '🎯 Тренажер',
            filters: [
                { id: 'statement', label: 'Твердження: зсув часу', match: { type: 'statement' } },
                { id: 'question', label: 'Питання', match: { type: 'question' } },
                { id: 'command', label: 'Прохання, накази, поради', match: { type: 'command' } },
                { id: 'grammar', label: 'say / tell, час, займенники', match: { type: 'grammar' } },
                { id: 'tricky', label: '🔥 Складні випадки', match: { tricky: true } }
            ],
            questions: QUESTIONS_DB
        },

        write: {
            tabLabel: '✍️ Написати',
            intro: {
                label: '✍️ Перекажи сам',
                html: [
                    'У ситуації — пряма мова, у дужках — слово, яке треба змінити. Впиши, як воно звучить у переказі.',
                    'Наприклад: «I\'m tired» → She said she ___ <i>(am)</i> → <b>was</b>.'
                ]
            },
            tasks: WRITE_TASKS
        }
    });
})();
