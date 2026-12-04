/**
 * Topic: Articles (a / an / the / no article).
 *
 * This file holds CONTENT ONLY. Rendering logic lives in assets/js/modules/*.
 * HTML fields (exampleEn, leftExample, rightExample, intro.html) are inserted as markup;
 * every other field is rendered as plain text.
 */
(function () {
    // Highlight styles (full class names so Tailwind can find them).
    const HL = 'text-emerald-300 underline decoration-2 underline-offset-4';
    const MARK_LEFT = 'bg-sky-200 dark:bg-sky-900/80 dark:text-sky-200 px-1 rounded';
    const MARK_RIGHT = 'bg-emerald-200 dark:bg-emerald-900/80 dark:text-emerald-200 px-1 rounded';

    const ar = text => `<span class="${HL}">${text}</span>`;
    const L = text => `<mark class="${MARK_LEFT}">${text}</mark>`;
    const R = text => `<mark class="${MARK_RIGHT}">${text}</mark>`;

    /** The "no article" option in the trainer. */
    const ZERO = '— (без артикля)';
    const OPTS = ['a', 'an', 'the', ZERO];
    const A = 0, AN = 1, THE = 2, NONE = 3;

    // Three questions a native speaker asks without noticing (shown in the overview intro).
    const STEP = 'px-2 py-1 rounded-lg bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700';
    const decisionHtml = `
        <ol class="mt-3 grid gap-1.5 text-sm" data-testid="article-steps">
            <li class="${STEP}"><b>1.</b> Обом зрозуміло, про що <b>саме</b> мова (вже згадували, воно одне, «найкращий»)? → <b>the</b></li>
            <li class="${STEP}"><b>2.</b> Ні, це <b>одна</b> річ з багатьох, яку можна порахувати? → <b>a / an</b> (за звуком: <i>a user, an hour</i>)</li>
            <li class="${STEP}"><b>3.</b> Множина або незлічуване <b>загалом</b>, ім'я, місто, країна? → <b>без артикля</b></li>
        </ol>`;

    // Memory pictures (rendered by assets/js/core/visuals.js).
    const tl = (title, marks, caption) => ({ type: 'timeline', title, marks, caption });
    const tr = (title, fromLabel, from, toLabel, to, caption) => ({ type: 'transform', title, fromLabel, from, toLabel, to, caption });
    /** A word of a transform: same `k` in both sentences = the same word moving. */
    const T = (t, k, hl) => ({ t, k: k || t, hl: !!hl });
    const at = (scale, active, caption) => Object.assign({}, scale, { active }, caption ? { caption } : {});

    const SPECIFIC = {
        type: 'scale', title: 'Наскільки конкретно', from: 'Загалом', to: 'Саме це', gradient: 'politeness',
        stops: [{ label: 'без артикля', note: 'загалом, усі' }, { label: 'a / an', note: 'одне з багатьох' }, { label: 'the', note: 'саме це, обом відомо' }]
    };
    const A_THE = tr('Перша згадка → друга', 'Вперше', [T('I saw'), T('a dog', 'dog', true), T('in the park.')],
        'Вже відомий', [T('The dog', 'dog', true), T('was huge.')],
        'Новий для слухача — a. Тепер обоє знаєте, про якого — the.');

    // -------------------------------------------------------------
    // 1. OVERVIEW
    // -------------------------------------------------------------
    const ITEMS = [
        {
            id: 'a_first',
            visual: [at(SPECIFIC, ['a / an']), A_THE],
            column: 'a_an',
            name: 'a / an: одна з багатьох',
            short: 'Будь-яка, неважливо яка, або вперше згадуємо',
            flow: [{ label: 'Що', value: 'злічуване, однина' }, { label: 'Яке саме', value: 'неважливо / нове' }],
            formula: [
                { label: 'Перед приголосним звуком', value: 'a book, a user, a one-day trip' },
                { label: 'Перед голосним звуком', value: 'an apple, an hour, an MVP' }
            ],
            essence: 'Одна річ з багатьох однакових, або ми вперше про неї згадуємо.',
            nuance: 'A / an походить від «one», тому тільки з однині злічуваних. «Can I borrow a pen?» — будь-яку ручку. Друга згадка вже з the: «I bought a laptop. The laptop is great.»',
            markers: ['There is a…', 'I need a…', 'one of many', 'перша згадка'],
            scenarioTag: 'Розповідь',
            exampleEn: `I found ${ar('a')} bug in the checkout. ${ar('The')} bug breaks payments.`,
            exampleUa: 'Я знайшов баг у чекауті. Цей баг ламає оплату.',
            exampleWhy: 'Перша згадка — a bug (один з багатьох можливих). Далі слухач уже знає, який саме, → the bug.'
        },
        {
            id: 'a_an_sound',
            column: 'a_an',
            name: 'a чи an: вирішує звук',
            short: 'Не літера, а перший звук слова',
            flow: [{ label: 'Приголосний звук', value: 'a' }, { label: 'Голосний звук', value: 'an' }],
            formula: [
                { label: 'a + звук [j], [w]', value: 'a university, a user, a one-way ticket' },
                { label: 'an + німа h / абревіатура', value: 'an hour, an honest man, an MBA, an SDK' }
            ],
            essence: 'Обираємо за тим, як слово звучить, а не як пишеться.',
            nuance: 'University і user починаються зі звуку [j] → a. Hour і honest — h не вимовляється → an. Абревіатури читаємо по літерах: MBA = «em-bi-ei» → an MBA; QA = «kju-ei» → a QA engineer.',
            markers: ['an hour', 'a university', 'an MVP', 'a QA', 'a European'],
            scenarioTag: 'Резюме',
            exampleEn: `I have ${ar('an')} MSc in Computer Science and ${ar('a')} university diploma in English.`,
            exampleUa: 'У мене є магістр з комп\'ютерних наук і університетський диплом з англійської.',
            exampleWhy: 'MSc читається «em-es-si» (голосний звук) → an; university — «ju» (приголосний [j]) → a.'
        },
        {
            id: 'a_job',
            column: 'a_an',
            name: 'a / an: професія й опис',
            short: 'Хто ти, який він',
            flow: [{ label: 'Українською', value: 'без артикля' }, { label: 'Англійською', value: 'a / an обов\'язково' }],
            formula: [
                { label: 'Професія', value: 'I\'m a / an + професія' },
                { label: 'Опис', value: 'It\'s a / an + (прикметник) + іменник' }
            ],
            essence: 'Коли кажеш, ким хтось є, або описуєш річ одним іменником.',
            nuance: '«I\'m QA engineer» — одна з найчастіших помилок україномовних. Правильно: «I\'m a QA engineer». Так само: «It\'s a good idea», «What a day!».',
            markers: ["I'm a…", "She's an…", "It's a…", 'What a…!'],
            scenarioTag: 'Співбесіда',
            exampleEn: `I'm ${ar('a')} QA engineer, and my brother is ${ar('an')} architect.`,
            exampleUa: 'Я QA-інженер, а мій брат — архітектор.',
            exampleWhy: 'Професія після be — завжди з a / an, хоча українською артикля немає.'
        },
        {
            id: 'the_known',
            visual: at(SPECIFIC, ['the']),
            column: 'the',
            name: 'the: обом зрозуміло, яке саме',
            short: 'Вже згадували або видно з ситуації',
            flow: [{ label: 'Слухач знає', value: 'яке саме' }, { label: 'Звідки', value: 'контекст / згадка' }],
            formula: [
                { label: 'Друга згадка', value: 'a bug → the bug' },
                { label: 'Зрозуміло з ситуації', value: 'Close the door. / Where\'s the manager?' }
            ],
            essence: 'І ти, і співрозмовник розумієте, про яку саме річ ідеться.',
            nuance: 'Не обов\'язково згадувати раніше: «Close the door» — у кімнаті одні двері; «the office», «the kitchen» — наші, спільні. The ≈ «той самий / цей».',
            markers: ['the one we talked about', 'the door', 'the office', 'the report'],
            scenarioTag: 'В офісі',
            exampleEn: `Could you send me ${ar('the')} report before ${ar('the')} meeting?`,
            exampleUa: 'Надішлеш мені звіт до зустрічі?',
            exampleWhy: 'Обоє знають, який звіт і яка зустріч, → the.'
        },
        {
            id: 'the_unique',
            visual: at(SPECIFIC, ['the'], 'Єдине у своєму роді: the sun, the internet, the CEO нашої компанії.'),
            column: 'the',
            name: 'the: єдине у своєму роді',
            short: 'Сонце, інтернет, уряд',
            flow: [{ label: 'Скільки таких', value: 'одне' }, { label: 'Артикль', value: 'the' }],
            formula: [
                { label: 'Єдине', value: 'the sun, the moon, the internet, the world' },
                { label: 'Єдине в нашому контексті', value: 'the government, the police, the capital' }
            ],
            essence: 'Речі, які існують в одному екземплярі (або один у нашому світі).',
            nuance: 'Ми не обираємо з багатьох — інший варіант просто не існує. Так само the weather, the news, the environment.',
            markers: ['the internet', 'the sun', 'the government', 'the news'],
            scenarioTag: 'Новини',
            exampleEn: `I read about it on ${ar('the')} internet.`,
            exampleUa: 'Я прочитав про це в інтернеті.',
            exampleWhy: 'Інтернет один → the internet.'
        },
        {
            id: 'the_superlative',
            visual: at(SPECIFIC, ['the'], 'Найкращий може бути тільки один → the best, the first, the same.'),
            column: 'the',
            name: 'the: найкращий, перший, той самий',
            short: 'Найвищий ступінь, порядкові, same / only',
            flow: [{ label: 'Таких', value: 'лише один' }, { label: 'Артикль', value: 'the' }],
            formula: [
                { label: 'Найвищий ступінь', value: 'the best, the most important' },
                { label: 'Порядок і «єдиний»', value: 'the first, the last, the same, the only' }
            ],
            essence: 'Коли слово саме робить річ єдиною: найкращий, перший, той самий.',
            nuance: '«The best day», «the first time», «the same team». Але «most people» (більшість людей) — без the: це не найвищий ступінь.',
            markers: ['the best', 'the first', 'the same', 'the only', 'the next'],
            scenarioTag: 'Найкращий день',
            exampleEn: `This is ${ar('the')} best coffee in the city!`,
            exampleUa: 'Це найкраща кава в місті!',
            exampleWhy: 'Найкраща може бути лише одна → the best.'
        },
        {
            id: 'zero_general',
            visual: at(SPECIFIC, ['без артикля'], 'Про всі речі такого типу загалом: Cats are cute. I love coffee.'),
            column: 'zero',
            name: 'Без артикля: загалом',
            short: 'Множина й незлічуване, коли говоримо взагалі',
            flow: [{ label: 'Про що', value: 'усі / взагалі' }, { label: 'Артикль', value: '—' }],
            formula: [
                { label: 'Загалом', value: 'Coffee helps me focus. / Cats are lazy.' },
                { label: 'Конкретне', value: 'The coffee in our office is awful.' }
            ],
            essence: 'Говоримо про річ чи людей загалом, а не про конкретних.',
            nuance: 'Українці часто ставлять тут the: «The life is hard» ✗ → «Life is hard» ✓. Але щойно з\'являється уточнення «яка саме» (in our office, that I bought) — потрібне the.',
            markers: ['in general', 'love / hate + іменник', 'people', 'life', 'money'],
            scenarioTag: 'Філософія',
            exampleEn: `${ar('Developers')} love ${ar('coffee')}, but ${ar('the')} coffee in our office is terrible.`,
            exampleUa: 'Розробники люблять каву, але кава в нашому офісі жахлива.',
            exampleWhy: 'Розробники й кава загалом — без артикля; конкретна кава в офісі — the.'
        },
        {
            id: 'zero_names',
            column: 'zero',
            name: 'Без артикля: імена, міста, дні',
            short: 'Люди, міста, більшість країн, дні, місяці, їжа',
            flow: [{ label: 'Що', value: 'власна назва / час' }, { label: 'Артикль', value: '—' }],
            formula: [
                { label: 'Назви', value: 'Kyiv, Ukraine, Poland, Mark, Main Street' },
                { label: 'Час і їжа', value: 'on Monday, in May, have lunch, at night' }
            ],
            essence: 'Більшість власних назв і слова для часу та прийомів їжі — без артикля.',
            nuance: '«Let\'s have lunch on Friday» — без артиклів. Але конкретний обід з описом: «The lunch we had yesterday was great».',
            markers: ['Kyiv', 'Ukraine', 'on Monday', 'in June', 'have breakfast'],
            scenarioTag: 'Плани',
            exampleEn: `Let's have ${ar('lunch')} on ${ar('Friday')} in ${ar('Lviv')}.`,
            exampleUa: 'Давай пообідаємо в п\'ятницю у Львові.',
            exampleWhy: 'Прийом їжі, день тижня й місто — без артикля.'
        },
        {
            id: 'zero_institutions',
            column: 'zero',
            name: 'go to school / bed / work',
            short: 'Заклад за призначенням — без артикля',
            flow: [{ label: 'За призначенням', value: 'go to school' }, { label: 'Як будівля', value: 'go to the school' }],
            formula: [
                { label: 'Мета закладу', value: 'go to school / work / bed / hospital / prison' },
                { label: 'Інша причина', value: 'go to the school (на збори), go to the hospital (відвідати)' }
            ],
            essence: 'Коли йдеш туди з тією метою, для якої місце існує, — артикля немає.',
            nuance: 'Учень іде to school, мама на батьківські збори — to the school. «At home», «at work», «in bed» — теж без артикля.',
            markers: ['go to bed', 'at work', 'at home', 'in hospital', 'at school'],
            scenarioTag: 'Розпорядок дня',
            exampleEn: `I usually leave ${ar('work')} at six and go to ${ar('bed')} at midnight.`,
            exampleUa: 'Зазвичай я йду з роботи о шостій і лягаю спати опівночі.',
            exampleWhy: 'Робота й ліжко — за призначенням → без артикля.'
        },
        {
            id: 'the_geo',
            column: 'names',
            name: 'the у назвах',
            short: 'Річки, моря, гори, «складені» країни',
            flow: [{ label: 'Країни-множина / союзи', value: 'the' }, { label: 'Звичайні країни', value: '—' }],
            formula: [
                { label: 'the', value: 'the Dnipro, the Black Sea, the Alps, the USA, the UK, the Netherlands' },
                { label: 'без артикля', value: 'Ukraine, Poland, Lake Geneva, Mount Everest, Europe' }
            ],
            essence: 'Річки, моря, океани, гірські хребти й країни з «states / kingdom / republic» або у множині — з the.',
            nuance: 'Логіка: the United States = «ті Сполучені Штати» (об\'єднання), the Netherlands — множина. Окреме озеро чи гора — без артикля.',
            markers: ['the USA', 'the UK', 'the Netherlands', 'the Black Sea', 'the Carpathians'],
            scenarioTag: 'Подорожі',
            exampleEn: `We flew from ${ar('Kyiv')} to ${ar('the')} Netherlands and then to ${ar('the')} USA.`,
            exampleUa: 'Ми полетіли з Києва до Нідерландів, а потім до США.',
            exampleWhy: 'Місто — без артикля; Netherlands (множина) і USA (States) — з the.'
        },
        {
            id: 'fixed_phrases',
            column: 'names',
            name: 'Сталі вирази',
            short: 'Запам\'ятати як цілі фрази',
            flow: [{ label: 'Спорт', value: 'play football' }, { label: 'Музика', value: 'play the guitar' }],
            formula: [
                { label: 'Без артикля', value: 'by bus, on foot, at home, on holiday, at night, play tennis' },
                { label: 'З the', value: 'play the piano, in the morning, go to the cinema, the same' }
            ],
            essence: 'Частину виразів простіше вивчити цілими, ніж виводити з правил.',
            nuance: 'Спорт — без артикля (play football), музичний інструмент — з the (play the guitar). In the morning / afternoon / evening, але at night.',
            markers: ['by car', 'on holiday', 'at night', 'play the piano', 'play chess'],
            scenarioTag: 'Хобі',
            exampleEn: `I play ${ar('the')} guitar in the evening and ${ar('football')} on weekends.`,
            exampleUa: 'Увечері я граю на гітарі, а на вихідних — у футбол.',
            exampleWhy: 'Інструмент — the guitar; спорт — football без артикля.'
        }
    ];

    // -------------------------------------------------------------
    // 2. VERSUS
    // -------------------------------------------------------------
    const VERSUS_PAIRS = [
        {
            id: 'a_vs_the',
            visual: A_THE,
            title: 'a vs the',
            subtitle: 'Будь-яка чи та сама?',
            leftName: 'a / an',
            leftTag: 'Будь-яка / нова',
            leftRule: 'Слухач не знає, яка саме, або це неважливо.',
            leftExample: `Can I borrow ${L('a')} pen? Mine has run out.`,
            leftUa: 'Можна позичити ручку? Моя закінчилася. (будь-яку)',
            rightName: 'the',
            rightTag: 'Відома обом',
            rightRule: 'Обоє розуміють, про яку саме.',
            rightExample: `Can I borrow ${R('the')} pen you used yesterday?`,
            rightUa: 'Можна позичити ту ручку, якою ти писав учора?',
            lifehack: 'Підстав «якусь» — якщо зміст не змінився, ставиш a. Підстав «ту саму / цю» — якщо підходить, ставиш the.'
        },
        {
            id: 'zero_vs_the',
            visual: at(SPECIFIC, ['без артикля', 'the']),
            title: 'Загалом vs конкретне',
            subtitle: 'Кава взагалі чи кава в нашому офісі?',
            leftName: 'без артикля',
            leftTag: 'Загалом',
            leftRule: 'Множина або незлічуване, коли говоримо про явище взагалі.',
            leftExample: `${L('Coffee')} helps me focus.`,
            leftUa: 'Кава допомагає мені зосередитися. (будь-яка кава)',
            rightName: 'the',
            rightTag: 'Конкретне',
            rightRule: 'Є уточнення: яка саме, чия, де.',
            rightExample: `${R('The')} coffee in our office is awful.`,
            rightUa: 'Кава в нашому офісі жахлива.',
            lifehack: 'Шукай уточнення після слова (in our office, that you made, of this company). Є уточнення → the. Немає, і мова «взагалі» → без артикля.'
        },
        {
            id: 'school_vs_the_school',
            title: 'go to school vs go to the school',
            subtitle: 'За призначенням чи просто будівля?',
            leftName: 'без артикля',
            leftTag: 'За призначенням',
            leftRule: 'Йдеш туди з тією метою, для якої це місце існує.',
            leftExample: `My son goes to ${L('school')} by bus.`,
            leftUa: 'Мій син їздить до школи автобусом. (він там учиться)',
            rightName: 'the',
            rightTag: 'Будівля / інша мета',
            rightRule: 'Йдеш у будівлю з іншою метою.',
            rightExample: `I went to ${R('the')} school to talk to his teacher.`,
            rightUa: 'Я ходив до школи поговорити з його вчителем.',
            lifehack: 'Так само bed, work, hospital, prison, church. Пацієнт — in hospital; відвідувач — at the hospital. (В американській англійській часто кажуть the hospital в обох випадках.)'
        },
        {
            id: 'a_vs_an',
            title: 'a vs an',
            subtitle: 'Звук, а не літера',
            leftName: 'a',
            leftTag: 'Приголосний звук',
            leftRule: 'Слово починається з приголосного звуку, навіть якщо пишеться з голосної.',
            leftExample: `${L('a')} university, ${L('a')} user, ${L('a')} one-day trip`,
            leftUa: 'університет, користувач, одноденна поїздка — звуки [j] і [w]',
            rightName: 'an',
            rightTag: 'Голосний звук',
            rightRule: 'Слово починається з голосного звуку, навіть якщо пишеться з приголосної.',
            rightExample: `${R('an')} hour, ${R('an')} honest answer, ${R('an')} MVP`,
            rightUa: 'година, чесна відповідь, MVP — h не читається, M читається «ем»',
            lifehack: 'Промов слово вголос. Абревіатури читаються по літерах: an SQL query («es-kju-el»), a QA team («kju-ei»), an API («ei-pi-ai»).'
        },
        {
            id: 'countries',
            title: 'Ukraine vs the UK',
            subtitle: 'Коли країні потрібен the?',
            leftName: 'без артикля',
            leftTag: 'Звичайна назва',
            leftRule: 'Більшість країн, міст і континентів.',
            leftExample: `She moved from ${L('Ukraine')} to ${L('Poland')}.`,
            leftUa: 'Вона переїхала з України до Польщі.',
            rightName: 'the',
            rightTag: 'Союз / множина',
            rightRule: 'У назві є states, kingdom, republic, emirates або вона у множині.',
            rightExample: `He works in ${R('the')} UK, and his sister lives in ${R('the')} Netherlands.`,
            rightUa: 'Він працює у Великій Британії, а його сестра живе в Нідерландах.',
            lifehack: 'the USA, the UK, the UAE, the Czech Republic, the Philippines, the Netherlands. Решта — без the.'
        },
        {
            id: 'sport_vs_instrument',
            title: 'play football vs play the guitar',
            subtitle: 'Спорт чи музика?',
            leftName: 'без артикля',
            leftTag: 'Спорт і ігри',
            leftRule: 'Види спорту, ігри.',
            leftExample: `We play ${L('football')} every Sunday.`,
            leftUa: 'Ми граємо у футбол щонеділі.',
            rightName: 'the',
            rightTag: 'Музичні інструменти',
            rightRule: 'Грати на інструменті — з the.',
            rightExample: `My brother plays ${R('the')} guitar in a band.`,
            rightUa: 'Мій брат грає на гітарі в гурті.',
            lifehack: 'Українська підказує: «грати В футбол» → без артикля; «грати НА гітарі» → the.'
        }
    ];

    // -------------------------------------------------------------
    // 3. TRAINER QUESTIONS (24 REAL-LIFE SITUATIONS)
    // -------------------------------------------------------------
    const q = (id, type, tricky, category, context, sentence, translation, correct, tenseName, explanation, visualHint) =>
        ({ id, type, tricky, category, context, sentence, translation, options: OPTS, correct, tenseName, explanation, visualHint });

    const QUESTIONS_DB = [
        q(1, 'a_the', false, 'a: перша згадка',
            'Розповідаєш другу про вихідні.',
            'Yesterday I watched ___ great film about space.',
            'Учора я подивився чудовий фільм про космос.',
            A, 'a', 'Друг ще не знає, про який фільм ідеться — перша згадка, один з багатьох → a.', '[Новий фільм] → a'),
        q(2, 'a_the', false, 'the: друга згадка',
            'Продовжуєш розповідь про той самий фільм.',
            '___ film was about a QA engineer who saves the world.',
            'Фільм був про QA-інженера, який рятує світ.',
            THE, 'the', 'Фільм уже згаданий — слухач знає, який саме → the.', '[a film] ──▶ [the film]'),
        q(3, 'a_the', true, 'the: зрозуміло з ситуації',
            'Ви з колегою в одній кімнаті, двері відчинені, протяг.',
            'Could you close ___ door, please?',
            'Зачини, будь ласка, двері.',
            THE, 'the', 'У кімнаті одні двері, обоє бачать, які саме → the, хоча їх раніше не згадували.', '[Ці двері] → the'),
        q(4, 'a_the', false, 'a: будь-яка',
            'Твоя ручка списалася, просиш у колеги якусь іншу.',
            'Can I borrow ___ pen? Mine has run out.',
            'Можна позичити ручку? Моя списалася.',
            A, 'a', 'Тобі підійде будь-яка ручка → a.', '[Будь-яка ручка] → a'),
        q(5, 'a_the', true, 'an: голосний звук',
            'Розповідаєш, скільки часу пішло на виправлення бага.',
            'It took ___ hour to fix the bug.',
            'На виправлення бага пішла година.',
            AN, 'an', 'У hour літера h не вимовляється, слово починається з голосного звуку → an hour.', 'h̶our → an'),
        q(6, 'a_the', true, 'a: звук [j]',
            'Розповідаєш про сестру-студентку.',
            'My sister studies at ___ university in Lviv.',
            'Моя сестра навчається в університеті у Львові.',
            A, 'a', 'University починається зі звуку [j] («ju»), а це приголосний → a university.', '[ju]niversity → a'),
        q(7, 'a_the', true, 'a: професія',
            'Представляєшся на нетворкінгу.',
            'I\'m ___ QA engineer at a fintech company.',
            'Я QA-інженер у фінтех-компанії.',
            A, 'a', 'Професія після be — з a / an. QA читається «kju-ei» (приголосний звук) → a QA engineer.', "I'm + a/an + професія"),
        q(8, 'a_the', false, 'the: єдине',
            'Друг питає, звідки ти дізнався новину.',
            'I read about it on ___ internet.',
            'Я прочитав про це в інтернеті.',
            THE, 'the', 'Інтернет існує в одному екземплярі → the internet.', '[Єдиний] → the'),
        q(9, 'a_the', false, 'the: найвищий ступінь',
            'Захоплюєшся кав\'ярнею, яку щойно відкрив для себе.',
            'This is ___ best coffee in the city!',
            'Це найкраща кава в місті!',
            THE, 'the', 'Найвищий ступінь (best) робить річ єдиною → the best.', 'the + best / most / first'),
        q(10, 'a_the', false, 'the same',
            'Пояснюєш, звідки знаєш нового знайомого.',
            'We work in ___ same team.',
            'Ми працюємо в одній команді.',
            THE, 'the', 'Same завжди з the: the same team, the same idea.', 'the same'),
        q(11, 'zero', true, 'Загалом: незлічуване',
            'Пояснюєш, чому щоранку п\'єш каву.',
            '___ coffee helps me focus in the morning.',
            'Кава допомагає мені зосередитися зранку.',
            NONE, 'no article', 'Кава взагалі (як напій) — незлічуване в загальному значенні → без артикля.', '[Кава взагалі] → —'),
        q(12, 'zero', true, 'Загалом: множина',
            'Сперечаєшся з другом про котів і собак загалом.',
            '___ cats are more independent than dogs.',
            'Коти незалежніші за собак.',
            NONE, 'no article', 'Усі коти загалом (множина, узагальнення) → без артикля. «The cats» = якісь конкретні коти.', '[Усі коти] → —'),
        q(13, 'zero', true, 'Конкретне: є уточнення',
            'Скаржишся на каву саме у вашому офісі.',
            '___ coffee in our office is terrible.',
            'Кава в нашому офісі жахлива.',
            THE, 'the', 'Є уточнення «in our office» — це вже не кава взагалі, а конкретна → the.', '[Кава + in our office] → the'),
        q(14, 'fixed', false, 'Місто',
            'Розповідаєш новим колегам, де живеш.',
            'I live in ___ Kyiv with my family.',
            'Я живу в Києві з родиною.',
            NONE, 'no article', 'Назви міст — без артикля.', 'Kyiv → —'),
        q(15, 'fixed', true, 'Країна з the',
            'Розповідаєш, де живе твоя сестра.',
            'My sister lives in ___ Netherlands.',
            'Моя сестра живе в Нідерландах.',
            THE, 'the', 'Netherlands — назва у множині → the Netherlands (як the USA, the UK).', 'Країна-множина → the'),
        q(16, 'fixed', false, 'Країна без the',
            'Ділишся враженнями від літньої подорожі.',
            'Last summer we travelled around ___ Poland.',
            'Минулого літа ми подорожували Польщею.',
            NONE, 'no article', 'Більшість країн — без артикля: Poland, Ukraine, France.', 'Poland → —'),
        q(17, 'zero', true, 'go to bed',
            'Розповідаєш про свій режим сну.',
            'I usually go to ___ bed at midnight.',
            'Зазвичай я лягаю спати опівночі.',
            NONE, 'no article', 'Bed за призначенням (спати) → go to bed без артикля. «Go to the bed» = підійти до конкретного ліжка.', 'go to bed'),
        q(18, 'zero', true, 'Заклад не за призначенням',
            'Мама ходила до школи не вчитися, а поговорити з учителем.',
            'Mum went to ___ school to talk to my teacher.',
            'Мама ходила до школи поговорити з моїм учителем.',
            THE, 'the', 'Мама не учениця — вона йде до будівлі з іншою метою → the school.', '[Будівля, не навчання] → the'),
        q(19, 'zero', false, 'Прийом їжі',
            'Пропонуєш колезі разом пообідати.',
            'Let\'s have ___ lunch together on Friday.',
            'Давай пообідаємо разом у п\'ятницю.',
            NONE, 'no article', 'Breakfast, lunch, dinner у загальному значенні — без артикля: have lunch.', 'have lunch'),
        q(20, 'fixed', false, 'Транспорт',
            'Розповідаєш, як добираєшся на роботу.',
            'I usually go to work by ___ bus.',
            'Зазвичай я їжджу на роботу автобусом.',
            NONE, 'no article', 'By + транспорт — сталий вираз без артикля: by bus, by car, by train.', 'by bus'),
        q(21, 'fixed', false, 'Музичний інструмент',
            'Розповідаєш про хобі брата.',
            'My brother plays ___ guitar in a band.',
            'Мій брат грає на гітарі в гурті.',
            THE, 'the', 'Грати на інструменті → play the guitar / the piano.', 'play the + інструмент'),
        q(22, 'fixed', true, 'Спорт',
            'Розповідаєш про традицію з друзями.',
            'We play ___ football every Sunday.',
            'Ми граємо у футбол щонеділі.',
            NONE, 'no article', 'Спорт і ігри — без артикля: play football, play chess.', 'play + спорт'),
        q(23, 'fixed', false, 'Море',
            'Згадуєш літню відпустку.',
            'We spent two weeks at ___ Black Sea.',
            'Ми провели два тижні на Чорному морі.',
            THE, 'the', 'Моря, океани, річки — з the: the Black Sea, the Dnipro.', 'Моря / річки → the'),
        q(24, 'zero', true, 'What + незлічуване',
            'Дивишся у вікно: злива й вітер.',
            'What ___ awful weather!',
            'Яка жахлива погода!',
            NONE, 'no article', 'Weather — незлічуване, тому з ним не буває a: What awful weather! (Але: What an awful day! — day злічуване.)', 'What + незлічуване → —')
    ];

    // -------------------------------------------------------------
    // 4. WRITE IT YOURSELF: type the phrase with the right article (or none)
    // -------------------------------------------------------------
    const WRITE_TASKS = [
        {
            id: 'w1', category: 'a / an: професія',
            context: 'Представляєшся на співбесіді.',
            sentence: 'I\'m ___ at a fintech company.', verb: 'QA engineer',
            translation: 'Я QA-інженер у фінтех-компанії.',
            answers: ['a QA engineer'],
            hint: 'Професія після be — з a / an. QA читається «kju-ei».',
            explanation: 'I\'m + a + професія → a QA engineer.'
        },
        {
            id: 'w2', category: 'a / an: звук',
            context: 'Розповідаєш, скільки зайняло налаштування тестового середовища.',
            sentence: 'It took me ___ to set up the test environment.', verb: 'hour',
            translation: 'Налаштування тестового середовища забрало в мене годину.',
            answers: ['an hour'],
            hint: 'Чи вимовляється h у hour?',
            explanation: 'H не вимовляється → голосний звук → an hour.'
        },
        {
            id: 'w3', category: 'the: зрозуміло з ситуації',
            context: 'За столом просиш передати сіль, що стоїть біля сусіда.',
            sentence: 'Could you pass me ___, please?', verb: 'salt',
            translation: 'Передай, будь ласка, сіль.',
            answers: ['the salt'],
            hint: 'Обоє бачать, про яку сіль ідеться.',
            explanation: 'Конкретна сіль на цьому столі → the salt.'
        },
        {
            id: 'w4', category: 'Загалом',
            context: 'Розповідаєш, що п\'ють у вашому офісі найчастіше.',
            sentence: '___ is the most popular drink among developers.', verb: 'coffee',
            translation: 'Кава — найпопулярніший напій серед розробників.',
            answers: ['Coffee'],
            hint: 'Кава взагалі, як напій.',
            explanation: 'Незлічуване в загальному значенні → без артикля: Coffee is…'
        },
        {
            id: 'w5', category: 'Конкретне',
            context: 'Хвалиш каву в кав\'ярні, де ви зараз сидите.',
            sentence: '___ in this café is amazing.', verb: 'coffee',
            translation: 'Кава в цій кав\'ярні неймовірна.',
            answers: ['The coffee'],
            hint: 'Є уточнення: in this café.',
            explanation: 'Конкретна кава (у цій кав\'ярні) → The coffee.'
        },
        {
            id: 'w6', category: 'Країна з the',
            context: 'Розповідаєш про переїзд подруги.',
            sentence: 'She moved to ___ last year.', verb: 'United Kingdom',
            translation: 'Минулого року вона переїхала до Великої Британії.',
            answers: ['the United Kingdom', 'the UK'],
            hint: 'Kingdom, States, Republic у назві → the.',
            explanation: 'United Kingdom — об\'єднання → the United Kingdom (the UK).'
        },
        {
            id: 'w7', category: 'Країна без артикля',
            context: 'Розповідаєш про себе.',
            sentence: 'I was born in ___.', verb: 'Ukraine',
            translation: 'Я народився в Україні.',
            answers: ['Ukraine'],
            hint: 'Більшість країн — без артикля.',
            explanation: 'Ukraine — без артикля (форма «the Ukraine» застаріла й некоректна).'
        },
        {
            id: 'w8', category: 'go to bed',
            context: 'Розповідаєш про режим сну.',
            sentence: 'I usually go to ___ around midnight.', verb: 'bed',
            translation: 'Зазвичай я лягаю спати близько опівночі.',
            answers: ['bed'],
            hint: 'Ліжко за призначенням.',
            explanation: 'Go to bed (спати) — без артикля.'
        },
        {
            id: 'w9', category: 'in hospital',
            context: 'Бабуся зламала ногу й лікується.',
            sentence: 'My grandmother is in ___ — she broke her leg.', verb: 'hospital',
            translation: 'Моя бабуся в лікарні — вона зламала ногу.',
            answers: ['hospital', 'the hospital'],
            hint: 'Вона пацієнтка — лікарня за призначенням.',
            explanation: 'Британська англійська: in hospital (як пацієнт). Американська: in the hospital. Обидва варіанти приймаються.'
        },
        {
            id: 'w10', category: 'Інструмент',
            context: 'Розповідаєш про друга-музиканта.',
            sentence: 'He plays ___ in a jazz band.', verb: 'piano',
            translation: 'Він грає на піаніно в джаз-бенді.',
            answers: ['the piano'],
            hint: 'Грати НА інструменті.',
            explanation: 'Музичний інструмент → play the piano.'
        },
        {
            id: 'w11', category: 'Спорт',
            context: 'Розповідаєш про суботню традицію.',
            sentence: 'We play ___ every Saturday.', verb: 'tennis',
            translation: 'Ми граємо в теніс щосуботи.',
            answers: ['tennis'],
            hint: 'Грати В гру / спорт.',
            explanation: 'Спорт → без артикля: play tennis.'
        },
        {
            id: 'w12', category: 'Найвищий ступінь',
            context: 'Тебе щойно взяли на роботу мрії.',
            sentence: 'This is ___ day of my life!', verb: 'good → найвищий ступінь',
            translation: 'Це найкращий день у моєму житті!',
            answers: ['the best'],
            hint: 'good – better – best, і найвищий ступінь — з the.',
            explanation: 'Найкращий день може бути лише один → the best.'
        },
        {
            id: 'w13', category: 'What + незлічуване',
            context: 'На дорозі густий туман і дощ.',
            sentence: 'What ___! I can\'t see anything.', verb: 'terrible weather',
            translation: 'Яка жахлива погода! Нічого не видно.',
            answers: ['terrible weather'],
            hint: 'Weather — злічуване чи ні?',
            explanation: 'Weather незлічуване → What terrible weather! (без a).'
        },
        {
            id: 'w14', category: 'an: голосний звук',
            context: 'Хочеш запропонувати команді нову ідею після обіду.',
            sentence: 'I\'ve got ___ — can we talk after lunch?', verb: 'idea',
            translation: 'У мене є ідея — можемо поговорити після обіду?',
            answers: ['an idea'],
            hint: 'Idea починається з голосного звуку.',
            explanation: 'Одна ідея, нова для слухачів, голосний звук → an idea.'
        },
        {
            id: 'w15', category: 'Гори',
            context: 'Розповідаєш про плани на зимові вихідні.',
            sentence: 'We\'re going skiing in ___ this weekend.', verb: 'Alps',
            translation: 'Цими вихідними ми їдемо кататися на лижах в Альпи.',
            answers: ['the Alps'],
            hint: 'Гірський хребет (множина).',
            explanation: 'Гірські хребти — з the: the Alps, the Carpathians.'
        },
        {
            id: 'w16', category: 'Дні тижня',
            context: 'Домовляєшся про зустріч.',
            sentence: 'Let\'s meet on ___ morning.', verb: 'Monday',
            translation: 'Давай зустрінемося в понеділок зранку.',
            answers: ['Monday'],
            hint: 'Дні тижня — з артиклем чи без?',
            explanation: 'Дні тижня — без артикля: on Monday, on Monday morning.'
        }
    ];

    EP.registerTopic({
        id: 'articles',
        title: 'Articles',
        brand: { main: 'Articles', accent: 'a · an · the' },
        subtitle: 'Як носій мови вирішує: a, an, the чи нічого',
        footerTip: 'Порада: спитай себе — <b>яке саме?</b> Зрозуміло обом → <b>the</b>. Одне з багатьох → <b>a / an</b>. Загалом, множина чи ім\'я → <b>без артикля</b>.',
        modules: ['overview', 'versus', 'trainer', 'write'],

        overview: {
            tabLabel: '🧭 Карта',
            intro: {
                label: '💡 Три питання замість таблиці правил',
                visual: SPECIFIC,
                html: [
                    'В українській артиклів немає, тому їх легко пропустити або поставити «про всяк випадок».',
                    'Носій мови не згадує правила — він підсвідомо ставить собі три питання:',
                    decisionHtml
                ]
            },
            columns: [
                { id: 'a_an', label: 'a / an', hint: 'Одна з багатьох, нова для слухача', tone: 'emerald' },
                { id: 'the', label: 'the', hint: 'Та сама, єдина, відома обом', tone: 'violet' },
                { id: 'zero', label: 'Без артикля', hint: 'Загалом, імена, заклади за призначенням', tone: 'sky' },
                { id: 'names', label: 'Назви й сталі вирази', hint: 'Що простіше запам\'ятати', tone: 'amber' }
            ],
            items: ITEMS
        },

        versus: {
            tabLabel: '⚔️ Битва',
            title: '⚔️ Битва артиклів: де найчастіше помиляються',
            description: 'Обери пару і подивись, яке питання ставить собі носій мови.',
            pairs: VERSUS_PAIRS
        },

        trainer: {
            tabLabel: '🎯 Тренажер',
            filters: [
                { id: 'a_the', label: 'a / an / the', match: { type: 'a_the' } },
                { id: 'zero', label: 'Загалом чи конкретне', match: { type: 'zero' } },
                { id: 'fixed', label: 'Назви й сталі вирази', match: { type: 'fixed' } },
                { id: 'tricky', label: '🔥 Складні випадки', match: { tricky: true } }
            ],
            questions: QUESTIONS_DB
        },

        write: {
            tabLabel: '✍️ Написати',
            intro: {
                label: '✍️ Тут ти вирішуєш сам: a, an, the чи нічого',
                html: [
                    'Впиши слово з дужок разом із правильним артиклем — або без нього, якщо артикль не потрібен.',
                    'Наприклад: <i>(hour)</i> → <b>an hour</b>, <i>(bed)</i> → <b>bed</b>.'
                ]
            },
            tasks: WRITE_TASKS
        }
    });
})();
