/**
 * Topic: Passive Voice.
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

    const pv = text => `<span class="${HL}">${text}</span>`;
    const L = text => `<mark class="${MARK_LEFT}">${text}</mark>`;
    const R = text => `<mark class="${MARK_RIGHT}">${text}</mark>`;

    // Memory pictures (rendered by assets/js/core/visuals.js).
    const tl = (title, marks, caption) => ({ type: 'timeline', title, marks, caption });
    const tr = (title, fromLabel, from, toLabel, to, caption) => ({ type: 'transform', title, fromLabel, from, toLabel, to, caption });
    /** A word of a transform: same `k` in both sentences = the same word moving. */
    const T = (t, k, hl) => ({ t, k: k || t, hl: !!hl });
    const at = (scale, active, caption) => Object.assign({}, scale, { active }, caption ? { caption } : {});

    const ACTIVE_PASSIVE = tr('Об\'єкт виходить на перше місце', 'Active', [T('The team', 'team'), T('tested', 'v'), T('the app', 'app')],
        'Passive', [T('The app', 'app', true), T('was tested', 'v', true), T('by the team', 'team')],
        'Головне — що сталося з app. Хто зробив — уже не важливо, тому by … часто зникає.');
    const toPassive = (title, from, to) => tr(title, 'Active', from, 'Passive', to);
    const CAUSATIVE = tr('Зробив не я, а для мене', 'Хтось зробив', [T('The barber', 'b'), T('cut', 'cut'), T('my hair', 'hair')],
        'have sth done', [T('I', 'i', true), T('had', 'had', true), T('my hair', 'hair'), T('cut', 'cut')],
        'have + що + V3: послугу зробив хтось інший.');

    // -------------------------------------------------------------
    // 1. OVERVIEW: PASSIVE FORMS AND CONSTRUCTIONS
    // -------------------------------------------------------------
    const FORMS = [
        {
            id: 'present_simple',
            visual: toPassive('am / is / are + V3', [T('They', 'who'), T('check', 'v'), T('every PR', 'obj')], [T('Every PR', 'obj', true), T('is checked', 'v', true)]),
            column: 'simple',
            name: 'Present Simple Passive',
            short: 'Процеси, правила, загальні факти',
            flow: [{ label: 'Час', value: 'завжди / регулярно' }, { label: 'Хто робить', value: 'неважливо' }],
            formula: [
                { label: 'Ствердження', value: 'am / is / are + V3' },
                { label: 'Питання / заперечення', value: 'Is it done? / It isn\'t done.' }
            ],
            essence: 'Як щось зазвичай робиться: процеси, правила, інструкції, факти.',
            nuance: 'Типово для робочих процесів і описів: що відбувається з річчю, а не хто конкретно це робить. Англійською так звучить природніше, ніж «they / people / somebody + дієслово».',
            markers: ['usually', 'always', 'every day', 'in + країна', 'is made / is used'],
            scenarioTag: 'Процес у команді',
            exampleEn: `Every pull request ${pv('is reviewed')} by two people before it ${pv('is merged')}.`,
            exampleUa: 'Кожен pull request переглядають двоє людей, перш ніж його змерджать.',
            exampleWhy: 'Мова про правило команди, а не про конкретних людей. Об\'єкт (pull request) — у фокусі, тому він стає підметом.'
        },
        {
            id: 'past_simple',
            visual: toPassive('was / were + V3', [T('Someone', 'who'), T('stole', 'v'), T('my bike', 'obj')], [T('My bike', 'obj', true), T('was stolen', 'v', true)]),
            column: 'simple',
            name: 'Past Simple Passive',
            short: 'Подія в минулому, виконавець неважливий',
            flow: [{ label: 'Час', value: 'минуле (коли — відомо)' }, { label: 'Хто робить', value: 'невідомо / неважливо' }],
            formula: [
                { label: 'Ствердження', value: 'was / were + V3' },
                { label: 'Питання / заперечення', value: 'Was it done? / It wasn\'t done.' }
            ],
            essence: 'Що сталося з чимось у минулому — новини, історія, неприємні події.',
            nuance: 'Найчастіший пасив у розмові: «my bike was stolen», «I was born», «it was built in 1932». Часто є маркер часу (yesterday, in 2010, last week).',
            markers: ['yesterday', 'last week', 'in 1990', 'ago', 'was born'],
            scenarioTag: 'Неприємна новина',
            exampleEn: `My bike ${pv('was stolen')} outside the office yesterday.`,
            exampleUa: 'Мій велосипед учора вкрали біля офісу.',
            exampleWhy: 'Хто вкрав — невідомо, а yesterday прив\'язує подію до минулого → was + V3.'
        },
        {
            id: 'future',
            visual: toPassive('will be + V3', [T('We', 'who'), T('will release', 'v'), T('the update', 'obj'), T('tomorrow')], [T('The update', 'obj', true), T('will be released', 'v', true), T('tomorrow')]),
            column: 'simple',
            name: 'Future Passive',
            short: 'Що буде зроблено',
            flow: [{ label: 'Час', value: 'майбутнє' }, { label: 'Хто робить', value: 'неважливо' }],
            formula: [
                { label: 'will', value: 'will be + V3' },
                { label: 'going to', value: 'am / is / are going to be + V3' }
            ],
            essence: 'Що станеться з чимось у майбутньому: анонси, плани, обіцянки.',
            nuance: 'Звучить офіційно й нейтрально — улюблена форма оголошень. Be після will не змінюється: will be done, а не will is done.',
            markers: ['tomorrow', 'next week', 'soon', 'by Friday', 'is going to be'],
            scenarioTag: 'Оголошення',
            exampleEn: `The results ${pv('will be announced')} on Monday.`,
            exampleUa: 'Результати оголосять у понеділок.',
            exampleWhy: 'Важливо, ЩО і КОЛИ буде, а не хто саме оголошуватиме → will be + V3.'
        },
        {
            id: 'present_perfect',
            visual: toPassive('has / have been + V3', [T('Somebody', 'who'), T('has fixed', 'v'), T('the bug', 'obj')], [T('The bug', 'obj', true), T('has been fixed', 'v', true)]),
            column: 'result',
            name: 'Present Perfect Passive',
            short: 'Вже зроблено — важливий результат',
            flow: [{ label: 'Дія', value: 'у минулому' }, { label: 'Результат', value: 'зараз' }],
            formula: [
                { label: 'Ствердження', value: 'has / have been + V3' },
                { label: 'Питання / заперечення', value: 'Has it been done? / It hasn\'t been done yet.' }
            ],
            essence: 'Щось уже зроблено (або ще ні), і зараз важливий саме результат.',
            nuance: 'Мова статусів і новин: «the bug has been fixed», «your order has been shipped». Без конкретного часу в минулому — інакше Past Simple.',
            markers: ['already', 'yet', 'just', 'so far', 'recently'],
            scenarioTag: 'Статус задачі',
            exampleEn: `Good news: the bug ${pv('has been fixed')} and the fix ${pv('has been deployed')}.`,
            exampleUa: 'Гарна новина: баг виправили, і фікс уже задеплоєно.',
            exampleWhy: 'Нас цікавить стан зараз (баг більше не відтворюється), а не момент виправлення → has been + V3.'
        },
        {
            id: 'continuous',
            visual: toPassive('is being / was being + V3', [T('They', 'who'), T('are repairing', 'v'), T('the road', 'obj')], [T('The road', 'obj', true), T('is being repaired', 'v', true)]),
            column: 'result',
            name: 'Continuous Passive',
            short: 'Саме зараз (або тоді) щось робиться',
            flow: [{ label: 'Час', value: 'у процесі' }, { label: 'Хто робить', value: 'неважливо' }],
            formula: [
                { label: 'Present', value: 'am / is / are being + V3' },
                { label: 'Past', value: 'was / were being + V3' }
            ],
            essence: 'Процес, який іде прямо зараз або йшов у певний момент у минулому.',
            nuance: 'Ключове слово — being. «The room is cleaned» — прибирають регулярно; «the room is being cleaned» — прибирають саме зараз.',
            markers: ['right now', 'at the moment', 'currently', 'when I came', 'still'],
            scenarioTag: 'Почекай хвилинку',
            exampleEn: `You can't use the meeting room — it ${pv('is being cleaned')}.`,
            exampleUa: 'Переговорку не можна зайняти — її саме прибирають.',
            exampleWhy: 'Прибирання триває в цей момент → is being + V3.'
        },
        {
            id: 'past_perfect',
            column: 'result',
            name: 'Past Perfect Passive',
            short: 'Було зроблено ще до іншої події',
            flow: [{ label: 'Спершу', value: 'зроблено' }, { label: 'Потім', value: 'інша подія в минулому' }],
            formula: [
                { label: 'Ствердження', value: 'had been + V3' },
                { label: 'Заперечення', value: 'had not (hadn\'t) been + V3' }
            ],
            essence: 'Результат, що вже був на момент іншої події в минулому.',
            nuance: 'Потрібен, коли розповідаєш історію і хочеш показати: «на той момент це вже сталося». Часто з already, by the time, when.',
            markers: ['already', 'by the time', 'before', 'when we arrived'],
            scenarioTag: 'Запізнились',
            exampleEn: `When we got to the box office, all the tickets ${pv('had already been sold')}.`,
            exampleUa: 'Коли ми дійшли до каси, усі квитки вже розпродали.',
            exampleWhy: 'Квитки продали ДО нашого приходу — це «минуле в минулому» → had been + V3.'
        },
        {
            id: 'modal',
            visual: toPassive('modal + be + V3', [T('You', 'who'), T('must sign', 'v'), T('the form', 'obj')], [T('The form', 'obj', true), T('must be signed', 'v', true)]),
            column: 'special',
            name: 'Modal Passive',
            short: 'Можна / треба / варто зробити',
            flow: [{ label: 'Модальне', value: 'can / must / should' }, { label: 'Далі', value: 'be + V3' }],
            formula: [
                { label: 'Зараз / майбутнє', value: 'must / can / should + be + V3' },
                { label: 'Про минуле', value: 'should / could + have been + V3' }
            ],
            essence: 'Правила, вимоги, поради й можливості щодо об\'єкта.',
            nuance: 'Після модального — be у початковій формі (must be fixed, а не must is fixed / must be fix). Про минуле: «should have been tested» — мали протестувати, але не протестували.',
            markers: ['must be', 'can be', 'should be', 'has to be', 'should have been'],
            scenarioTag: 'Вимога до релізу',
            exampleEn: `This bug ${pv('must be fixed')} before the release — it ${pv('should have been caught')} earlier.`,
            exampleUa: 'Цей баг треба виправити до релізу — його мали помітити раніше.',
            exampleWhy: 'must be + V3 — вимога щодо бага; should have been + V3 — жаль чи критика щодо минулого.'
        },
        {
            id: 'causative',
            visual: CAUSATIVE,
            column: 'special',
            name: 'Have / Get something done',
            short: 'Хтось робить це для тебе',
            flow: [{ label: 'Ти', value: 'організуєш' }, { label: 'Робить', value: 'майстер / сервіс' }],
            formula: [
                { label: 'Нейтрально', value: 'have + об\'єкт + V3' },
                { label: 'Розмовно', value: 'get + об\'єкт + V3' }
            ],
            essence: 'Ти не робиш сам, а замовляєш послугу: стрижка, ремонт, доставка.',
            nuance: 'Пастка для українців: «я відремонтував машину» часто означає «віддав у сервіс». Англійською I repaired my car = власноруч. Якщо в сервісі — I had my car repaired.',
            markers: ['have my hair cut', 'get it fixed', 'had it delivered', 'need to get … done'],
            scenarioTag: 'Сервіс',
            exampleEn: `I need to ${pv('get my phone fixed')} — the screen is cracked.`,
            exampleUa: 'Мені треба віддати телефон у ремонт — екран тріснув.',
            exampleWhy: 'Ремонтуватиме майстер, а ти лише організуєш → get + об\'єкт + V3.'
        },
        {
            id: 'reporting',
            visual: tr('It is said… → He is said to…', 'People say', [T('People say', 'say'), T('that'), T('he', 'he'), T('is', 'is'), T('rich')], 'Passive', [T('He', 'he', true), T('is said', 'say', true), T('to be', 'is', true), T('rich')]),
            column: 'special',
            name: 'It is said that… / He is said to…',
            short: 'Кажуть, вважається, очікується',
            flow: [{ label: 'Джерело', value: 'люди загалом' }, { label: 'Тон', value: 'нейтральний, новинний' }],
            formula: [
                { label: 'Безособово', value: 'It is said / believed / expected that…' },
                { label: 'Через особу', value: 'He is said / believed + to + V' }
            ],
            essence: 'Передати думку «людей загалом» без конкретного джерела.',
            nuance: 'Типово для новин і формальних текстів. «People say he is a genius» → «He is said to be a genius». Після особи — to + інфінітив.',
            markers: ['is said', 'is believed', 'is expected', 'is thought', 'is known'],
            scenarioTag: 'Чутки й новини',
            exampleEn: `The new team lead ${pv('is said to be')} great at system design.`,
            exampleUa: 'Кажуть, новий тімлід дуже сильний у system design.',
            exampleWhy: 'Хто саме це каже — неважливо; це загальна думка → is said + to be.'
        }
    ];

    // -------------------------------------------------------------
    // 2. VERSUS: COMMON CONFUSIONS
    // -------------------------------------------------------------
    const VERSUS_PAIRS = [
        {
            id: 'active_vs_passive',
            visual: ACTIVE_PASSIVE,
            title: 'Active vs Passive',
            subtitle: 'Що важливіше: хто зробив чи що сталося?',
            leftName: 'Active',
            leftTag: 'Важливо, хто',
            leftRule: 'Виконавець відомий і важливий — він і стає підметом. Це звичайний, прямий спосіб говорити.',
            leftExample: `I ${L('found')} a critical bug in the checkout.`,
            leftUa: 'Я знайшов критичний баг у чекауті. (Це моя заслуга!)',
            rightName: 'Passive',
            rightTag: 'Важливо, що сталося',
            rightRule: 'Виконавець невідомий, очевидний або неважливий — у фокусі об\'єкт.',
            rightExample: `A critical bug ${R('was found')} in the checkout.`,
            rightUa: 'У чекауті знайшли критичний баг. (Хто — зараз не головне.)',
            lifehack: 'Якщо в активному реченні підмет — someone, people, they або «очевидно хто» (поліція арештувала, лікар оперував), пасив звучить природніше. Але не ховайся за пасивом, коли треба взяти відповідальність: «I broke the build» чесніше, ніж «The build was broken».'
        },
        {
            id: 'past_vs_perfect',
            title: 'was done vs has been done',
            subtitle: 'Коли сталося чи що маємо зараз?',
            leftName: 'Past Simple Passive',
            leftTag: 'Коли — відомо',
            leftRule: 'Подія прив\'язана до моменту в минулому: yesterday, in 2019, last sprint.',
            leftExample: `The release ${L('was postponed')} yesterday.`,
            leftUa: 'Реліз перенесли вчора.',
            rightName: 'Present Perfect Passive',
            rightTag: 'Результат зараз',
            rightRule: 'Час неважливий або не названий; важливо, що це вже так.',
            rightExample: `Heads up: the release ${R('has been postponed')}.`,
            rightUa: 'Увага: реліз перенесено. (І це актуально зараз.)',
            lifehack: 'Є слово з конкретним минулим часом (yesterday, ago, in May) → was / were. Свіжа новина або статус (already, yet, just) → has / have been.'
        },
        {
            id: 'simple_vs_continuous',
            title: 'is done vs is being done',
            subtitle: 'Регулярно чи саме зараз?',
            leftName: 'Present Simple Passive',
            leftTag: 'Регулярно',
            leftRule: 'Звичайний порядок речей, розклад, правило.',
            leftExample: `The office ${L('is cleaned')} every evening.`,
            leftUa: 'Офіс прибирають щовечора.',
            rightName: 'Present Continuous Passive',
            rightTag: 'Саме зараз',
            rightRule: 'Процес триває в цей момент. Ключове слово — being.',
            rightExample: `The office ${R('is being cleaned')} — let's meet in the kitchen.`,
            rightUa: 'Офіс саме прибирають — зустріньмося на кухні.',
            lifehack: 'Чуєш «right now / at the moment» або бачиш процес на власні очі → додай being.'
        },
        {
            id: 'passive_vs_causative',
            visual: CAUSATIVE,
            title: 'Passive vs Have something done',
            subtitle: 'Щось зроблено — чи ти замовив, щоб це зробили?',
            leftName: 'Passive',
            leftTag: 'Фокус на речі',
            leftRule: 'Просто повідомляємо, що з річчю сталося.',
            leftExample: `My laptop ${L('was repaired')} in two days.`,
            leftUa: 'Мій ноутбук відремонтували за два дні.',
            rightName: 'Have / Get something done',
            rightTag: 'Ти — замовник',
            rightRule: 'Підмет — ти, бо ти організував послугу, а виконав хтось інший.',
            rightExample: `I ${R('had my laptop repaired')} last week.`,
            rightUa: 'Я віддав ноутбук у ремонт минулого тижня.',
            lifehack: 'Перевір: «я зробив це власноруч?» Якщо ні — не кажи I repaired / I cut my hair. Кажи I had it repaired, I had my hair cut.'
        },
        {
            id: 'be_vs_get',
            title: 'be done vs get done',
            subtitle: 'Нейтральний пасив чи розмовна подія?',
            leftName: 'be + V3',
            leftTag: 'Нейтрально',
            leftRule: 'Стандартний пасив для будь-якого стилю, від листа до новин.',
            leftExample: `He ${L('was promoted')} last month.`,
            leftUa: 'Його підвищили минулого місяця.',
            rightName: 'get + V3',
            rightTag: 'Розмовно, про зміну',
            rightRule: 'У розмові, коли щось трапилося з кимось — часто несподівано чи неприємно.',
            rightExample: `Guess what? I finally ${R('got promoted')}!`,
            rightUa: 'Уяви, мене нарешті підвищили!',
            lifehack: 'get-пасив — тільки для подій-змін: got hired, got fired, got stuck, got lost, got married. Для станів і процесів — лише be: «English is spoken here», не «gets spoken».'
        },
        {
            id: 'by_vs_with',
            title: 'by vs with',
            subtitle: 'Хто зробив чи чим зробили?',
            leftName: 'by + виконавець',
            leftTag: 'Хто',
            leftRule: 'Людина чи сила, що виконала дію. Додаємо, лише коли це нова або важлива інформація.',
            leftExample: `"1984" was written ${L('by')} George Orwell.`,
            leftUa: '«1984» написав Джордж Орвелл.',
            rightName: 'with + інструмент',
            rightTag: 'Чим',
            rightRule: 'Інструмент або матеріал, за допомогою якого виконали дію.',
            rightExample: `The lock was opened ${R('with')} a paper clip.`,
            rightUa: 'Замок відкрили скріпкою.',
            lifehack: 'Хто? → by. Чим? → with. І пам\'ятай: у більшості пасивних речень by взагалі не потрібен — «My bike was stolen by someone» звучить зайво.'
        }
    ];

    // -------------------------------------------------------------
    // 3. TRAINER QUESTIONS (24 REAL-LIFE SITUATIONS)
    // -------------------------------------------------------------
    const QUESTIONS_DB = [
        {
            id: 1, type: 'form', tricky: false,
            category: 'Present Simple Passive',
            context: 'Пояснюєш новому колезі, як у команді працюють з багами.',
            sentence: 'All bugs ___ in Jira before the sprint review.',
            translation: 'Усі баги заводять у Jira до огляду спринту.',
            options: ['are logged', 'log', 'are logging', 'logged'],
            correct: 0,
            tenseName: 'Present Simple Passive',
            explanation: 'Регулярний процес, і важливо, що відбувається з багами, а не хто їх заводить → are + V3. «Bugs log» означало б, що баги самі щось логують.',
            visualHint: '[Щоразу: баг] ──▶ [заводиться в Jira]'
        },
        {
            id: 2, type: 'form', tricky: false,
            category: 'Past Simple Passive',
            context: 'Пояснюєш другу, чому сьогодні прийшов пішки.',
            sentence: 'My bike ___ outside the office yesterday.',
            translation: 'Мій велосипед учора вкрали біля офісу.',
            options: ['stole', 'was stolen', 'has been stolen', 'is stolen'],
            correct: 1,
            tenseName: 'Past Simple Passive',
            explanation: 'Є yesterday → Past Simple. Хто вкрав — невідомо, і велосипед не міг вкрасти сам → was + V3 (steal – stole – stolen).',
            visualHint: '[Учора] ──▶ [велосипед вкрали]'
        },
        {
            id: 3, type: 'form', tricky: true,
            category: 'Present Perfect Passive',
            context: 'Пишеш у чат команди: реліз перенесли, нова дата ще невідома.',
            sentence: 'Heads up: the release ___ until further notice.',
            translation: 'Увага: реліз перенесено до подальшого повідомлення.',
            options: ['was postponed', 'has been postponed', 'is postponing', 'postponed'],
            correct: 1,
            tenseName: 'Present Perfect Passive',
            explanation: 'Свіжа новина, важливий стан зараз, конкретного часу немає → has been + V3. «Was postponed» потребувало б моменту в минулому (yesterday, on Monday).',
            visualHint: '[Перенесли] ──▶ [Зараз: релізу немає]'
        },
        {
            id: 4, type: 'form', tricky: false,
            category: 'Present Continuous Passive',
            context: 'Переговорку саме прибирають, тому ви з колегою йдете на кухню.',
            sentence: 'Let\'s talk in the kitchen — the meeting room ___ right now.',
            translation: 'Поговорімо на кухні — переговорку саме прибирають.',
            options: ['is cleaned', 'is being cleaned', 'is cleaning', 'has cleaned'],
            correct: 1,
            tenseName: 'Present Continuous Passive',
            explanation: 'Right now → процес у цей момент → is being + V3. «Is cleaned» — так буває регулярно; «is cleaning» — кімната сама щось прибирає.',
            visualHint: '[Зараз ▶▶▶ прибирання триває]'
        },
        {
            id: 5, type: 'form', tricky: false,
            category: 'Future Passive',
            context: 'Організатор хакатону розповідає, коли оголосять переможців.',
            sentence: 'The winners ___ on Friday evening.',
            translation: 'Переможців оголосять у п\'ятницю ввечері.',
            options: ['will announce', 'will be announced', 'are announcing', 'were announced'],
            correct: 1,
            tenseName: 'Future Passive',
            explanation: 'Переможців оголошуватимуть (не вони самі оголошують) → will be + V3. «The winners will announce» = переможці щось оголосять самі.',
            visualHint: '[Зараз] ──▶ [П\'ятниця: оголошення]'
        },
        {
            id: 6, type: 'form', tricky: true,
            category: 'Modal Passive',
            context: 'Тимлід про критичний баг за день до релізу.',
            sentence: 'This bug ___ before we release.',
            translation: 'Цей баг треба виправити до релізу.',
            options: ['must fix', 'must be fixed', 'must be fix', 'must fixed'],
            correct: 1,
            tenseName: 'Modal Passive',
            explanation: 'Після модального — be + V3: must be fixed. Типові помилки: пропустити be (must fixed) або забути V3 (must be fix).',
            visualHint: '[Вимога] ──▶ [баг виправлено до релізу]'
        },
        {
            id: 7, type: 'form', tricky: true,
            category: 'Past Perfect Passive',
            context: 'Ви прийшли на концерт, а квитки вже розпродали.',
            sentence: 'When we got to the box office, all the tickets ___ already.',
            translation: 'Коли ми дійшли до каси, усі квитки вже розпродали.',
            options: ['had been sold', 'have been sold', 'had sold', 'were selling'],
            correct: 0,
            tenseName: 'Past Perfect Passive',
            explanation: 'Квитки продали ДО того, як ми прийшли (минуле в минулому) → had been + V3. «Had sold» — квитки самі щось продали.',
            visualHint: '[Квитки продано] ──▶ [Ми прийшли] ──▶ [Зараз]'
        },
        {
            id: 8, type: 'form', tricky: true,
            category: 'Past Continuous Passive',
            context: 'Пояснюєш, чому вчора працював з дому: в офісі якраз фарбували стіни.',
            sentence: 'I worked from home yesterday because the office ___.',
            translation: 'Учора я працював з дому, бо в офісі фарбували стіни.',
            options: ['was painted', 'was being painted', 'is being painted', 'was painting'],
            correct: 1,
            tenseName: 'Past Continuous Passive',
            explanation: 'Фарбування тривало в той момент → was being + V3. «Was painted» — уже пофарбований (результат), тоді не було б причини сидіти вдома.',
            visualHint: '[Учора ▶▶▶ фарбування триває]'
        },
        {
            id: 9, type: 'usage', tricky: true,
            category: 'be born',
            context: 'Знайомишся з колегами з іншої країни.',
            sentence: 'I ___ in Lviv, but I live in Kyiv now.',
            translation: 'Я народився у Львові, але зараз живу в Києві.',
            options: ['born', 'was born', 'am born', 'have born'],
            correct: 1,
            tenseName: 'be born',
            explanation: 'Born — це V3 від bear, тож «народитися» англійською завжди пасив: I was born. Українське «я народився» активне — звідси помилка «I born».',
            visualHint: '[Колись: народження] ──▶ was born'
        },
        {
            id: 10, type: 'usage', tricky: true,
            category: 'Актив чи пасив',
            context: 'Хвалишся на дейлі, що сам знайшов критичний баг.',
            sentence: 'I ___ a critical bug in the payment flow yesterday.',
            translation: 'Учора я знайшов критичний баг у процесі оплати.',
            options: ['found', 'was found', 'have been found', 'was finding'],
            correct: 0,
            tenseName: 'Active',
            explanation: 'Виконавець — ти, і це головна новина → актив. «I was found» означало б «мене знайшли».',
            visualHint: '[Я] ──знайшов──▶ [баг]'
        },
        {
            id: 11, type: 'usage', tricky: false,
            category: 'get-пасив',
            context: 'Друг радісно пише, що його нарешті взяли в стартап мрії.',
            sentence: 'Guess what? I finally ___ at that startup!',
            translation: 'Уяви, мене нарешті взяли в той стартап!',
            options: ['got hired', 'hired', 'have hired', 'was hiring'],
            correct: 0,
            tenseName: 'get + V3',
            explanation: 'Get + V3 — розмовний пасив про подію, що сталася з тобою. «I hired» = я когось найняв.',
            visualHint: '[Мене] ◀──найняли── [стартап]'
        },
        {
            id: 12, type: 'usage', tricky: true,
            category: 'Have something done',
            context: 'Ноутбук ремонтував не ти, а сервісний центр.',
            sentence: 'I ___ last week, so it works fine now.',
            translation: 'Я віддав ноутбук у ремонт минулого тижня, тож тепер він працює.',
            options: ['repaired my laptop', 'had my laptop repaired', 'had repaired my laptop', 'was repaired my laptop'],
            correct: 1,
            tenseName: 'have + об\'єкт + V3',
            explanation: 'Ремонтував майстер, а ти організував → have + об\'єкт + V3. «I repaired my laptop» англійською = власноруч. «Had repaired my laptop» — це Past Perfect, інший зміст.',
            visualHint: '[Я] ──замовив──▶ [майстер ремонтує]'
        },
        {
            id: 13, type: 'usage', tricky: false,
            category: 'Have something done',
            context: 'Завтра йдеш у перукарню.',
            sentence: 'I\'m going to ___ tomorrow.',
            translation: 'Завтра піду підстригтися.',
            options: ['cut my hair', 'have my hair cut', 'have cut my hair', 'be cut my hair'],
            correct: 1,
            tenseName: 'have + об\'єкт + V3',
            explanation: 'Стриже перукар → have my hair cut. «I\'m going to cut my hair» = підстрижусь сам, ножицями вдома.',
            visualHint: '[Я] ──замовляю──▶ [перукар стриже]'
        },
        {
            id: 14, type: 'usage', tricky: false,
            category: 'by + виконавець',
            context: 'Обговорюєте з другом улюблену книжку.',
            sentence: '"1984" was written ___ George Orwell.',
            translation: '«1984» написав Джордж Орвелл.',
            options: ['by', 'with', 'from', 'of'],
            correct: 0,
            tenseName: 'by',
            explanation: 'Хто виконав дію → by. Тут автор — важлива інформація, тому його варто назвати.',
            visualHint: '[Книжка] ◀──написав── by [Orwell]'
        },
        {
            id: 15, type: 'usage', tricky: true,
            category: 'with + інструмент',
            context: 'Розповідаєш, як відкрили шафку, коли загубився ключ.',
            sentence: 'The lock was opened ___ a paper clip.',
            translation: 'Замок відкрили скріпкою.',
            options: ['by', 'with', 'from', 'of'],
            correct: 1,
            tenseName: 'with',
            explanation: 'Скріпка — інструмент, а не виконавець → with. By означало б, що скріпка сама відчинила замок.',
            visualHint: '[Хтось] ──скріпкою (with)──▶ [замок]'
        },
        {
            id: 16, type: 'usage', tricky: false,
            category: 'He is said to…',
            context: 'Колеги розповідають про нового тімліда, з яким ти ще не працював.',
            sentence: 'The new team lead ___ to be really good at system design.',
            translation: 'Кажуть, новий тімлід дуже сильний у system design.',
            options: ['says', 'is said', 'said', 'is saying'],
            correct: 1,
            tenseName: 'is said to',
            explanation: 'People say he is… → He is said to be… Тімлід сам цього не каже — так кажуть про нього.',
            visualHint: '[Люди кажуть] ──▶ [про тімліда]'
        },
        {
            id: 17, type: 'usage', tricky: false,
            category: 'It is believed that…',
            context: 'Читаєш новину про масштабний збій сервісу.',
            sentence: 'It ___ that the outage was caused by a faulty update.',
            translation: 'Вважається, що збій спричинило невдале оновлення.',
            options: ['believes', 'is believed', 'is believing', 'has believed'],
            correct: 1,
            tenseName: 'It is believed that',
            explanation: 'Безособова новинна конструкція: It is believed / said / expected that… Believe не вживається в Continuous.',
            visualHint: '[Загальна думка] ──▶ [причина збою]'
        },
        {
            id: 18, type: 'form', tricky: true,
            category: 'Питання в Present Perfect Passive',
            context: 'Питаєш у QA-чаті, чи вже перевірили фікс.',
            sentence: '___ the fix been tested yet?',
            translation: 'Фікс уже протестували?',
            options: ['Has', 'Was', 'Is', 'Did'],
            correct: 0,
            tenseName: 'Present Perfect Passive',
            explanation: 'Yet + статус зараз → Present Perfect. У питанні has виходить уперед: Has it been tested? Did та was з been не поєднуються.',
            visualHint: '[Тестування?] ──▶ [Статус зараз]'
        },
        {
            id: 19, type: 'form', tricky: true,
            category: 'Заперечення в Present Perfect Passive',
            context: 'Скаржишся, що кран у квартирі досі не полагодили.',
            sentence: 'The tap ___ yet — I\'ve been calling the landlord all week.',
            translation: 'Кран досі не полагодили — я весь тиждень дзвоню власнику.',
            options: ['hasn\'t been fixed', 'wasn\'t fixed', 'isn\'t fixing', 'hasn\'t fixed'],
            correct: 0,
            tenseName: 'Present Perfect Passive',
            explanation: 'Yet + результат на зараз → hasn\'t been + V3. «The tap hasn\'t fixed» = кран сам нічого не полагодив; been обов\'язкове.',
            visualHint: '[Тиждень тому ─── зараз: досі зламаний]'
        },
        {
            id: 20, type: 'usage', tricky: true,
            category: 'Неперехідні дієслова',
            context: 'Свідок розповідає поліції про ДТП.',
            sentence: 'The accident ___ at about 5 PM.',
            translation: 'Аварія сталася близько 17:00.',
            options: ['happened', 'was happened', 'has happened', 'was happening'],
            correct: 0,
            tenseName: 'Active (no object)',
            explanation: 'Happen, arrive, die, appear, occur не мають об\'єкта, тому пасиву в них немає. «Was happened» — дуже поширена помилка.',
            visualHint: '[17:00] ──▶ [аварія сталася]'
        },
        {
            id: 21, type: 'form', tricky: true,
            category: 'should have been + V3',
            context: 'Ретро: зміну задеплоїли без код-рев\'ю, і все впало.',
            sentence: 'This change ___ before the deploy.',
            translation: 'Цю зміну мали переглянути до деплою.',
            options: ['should have reviewed', 'should have been reviewed', 'should be reviewed', 'should been reviewed'],
            correct: 1,
            tenseName: 'Modal Passive (past)',
            explanation: 'Критика минулого: мали зробити, але не зробили → should have been + V3. «Should be reviewed» — про теперішнє/майбутнє.',
            visualHint: '[Мало бути рев\'ю ✗] ──▶ [Деплой] ──▶ [Падіння]'
        },
        {
            id: 22, type: 'form', tricky: false,
            category: 'Питання в Present Simple Passive',
            context: 'Іноземний колега питає, як вимовляється твоє прізвище.',
            sentence: 'How ___ your surname pronounced?',
            translation: 'Як вимовляється твоє прізвище?',
            options: ['is', 'does', 'has', 'was'],
            correct: 0,
            tenseName: 'Present Simple Passive',
            explanation: 'Загальний факт → is + V3. У питанні is стає перед підметом. Does не поєднується з V3.',
            visualHint: '[Завжди] ──▶ [вимовляється]'
        },
        {
            id: 23, type: 'usage', tricky: false,
            category: 'get-пасив',
            context: 'Пояснюєш, чому запізнився на зустріч.',
            sentence: 'Sorry I\'m late — I ___ in traffic.',
            translation: 'Вибач за запізнення — я застряг у заторі.',
            options: ['got stuck', 'stuck', 'was sticking', 'have stuck'],
            correct: 0,
            tenseName: 'get + V3',
            explanation: 'Get stuck — стала розмовна фраза: «застрягти». Так само get lost, get fired, get caught.',
            visualHint: '[Дорога] ──▶ [застряг]'
        },
        {
            id: 24, type: 'form', tricky: false,
            category: 'going to be + V3',
            context: 'Оголошення в ЖК: дорогу біля будинку ремонтуватимуть наступного місяця.',
            sentence: 'The road near our building ___ next month.',
            translation: 'Дорогу біля нашого будинку ремонтуватимуть наступного місяця.',
            options: ['is going to be repaired', 'is going to repair', 'is repaired', 'has been repaired'],
            correct: 0,
            tenseName: 'Future Passive (going to)',
            explanation: 'План на майбутнє, ремонтує хтось інший → is going to be + V3. «Is going to repair» = дорога сама щось ремонтуватиме.',
            visualHint: '[Зараз: план] ──▶ [Наступний місяць: ремонт]'
        }
    ];

    // -------------------------------------------------------------
    // 4. WRITE IT YOURSELF (typed answers)
    // -------------------------------------------------------------
    const WRITE_TASKS = [
        {
            id: 'w1',
            category: 'Present Simple Passive',
            context: 'Розповідаєш, звідки береться кава.',
            sentence: 'Most of the world\'s coffee ___ in Brazil.',
            verb: 'grow',
            translation: 'Більшість кави у світі вирощують у Бразилії.',
            answers: ['is grown'],
            hint: 'Загальний факт → is / are + V3. grow – grew – grown.',
            explanation: 'Факт, а хто саме вирощує — неважливо → is grown.'
        },
        {
            id: 'w2',
            category: 'Past Simple Passive',
            context: 'Гід розповідає про старий міст.',
            sentence: 'This bridge ___ in 1932.',
            verb: 'build',
            translation: 'Цей міст збудували в 1932 році.',
            answers: ['was built'],
            hint: 'Конкретний рік у минулому → was / were + V3. build – built – built.',
            explanation: 'In 1932 → Past Simple; міст не будував себе сам → was built.'
        },
        {
            id: 'w3',
            category: 'Present Perfect Passive',
            context: 'Отримуєш лист від банку.',
            sentence: 'Your account ___ due to suspicious activity.',
            verb: 'block',
            translation: 'Ваш рахунок заблоковано через підозрілу активність.',
            answers: ['has been blocked'],
            hint: 'Новина, важливий стан зараз → has / have been + V3.',
            explanation: 'Важливий результат на зараз (рахунок заблокований), час не названо → has been blocked.'
        },
        {
            id: 'w4',
            category: 'Present Continuous Passive',
            context: 'Офіціант пояснює, чому замовлення ще не принесли.',
            sentence: 'Sorry for the wait — your order ___ right now.',
            verb: 'prepare',
            translation: 'Перепрошуємо за очікування — ваше замовлення саме готують.',
            answers: ['is being prepared'],
            hint: 'Right now + пасив → is / are being + V3.',
            explanation: 'Процес триває саме зараз → is being prepared.'
        },
        {
            id: 'w5',
            category: 'Future Passive',
            context: 'HR розповідає про переїзд команди.',
            sentence: 'The new office ___ by next spring.',
            verb: 'finish',
            translation: 'Новий офіс добудують до наступної весни.',
            answers: ['will be finished', 'is going to be finished', 'will have been finished'],
            hint: 'Майбутнє + пасив → will be + V3.',
            explanation: 'Офіс не добудовує себе сам, мова про майбутнє → will be finished (або is going to be finished).'
        },
        {
            id: 'w6',
            category: 'Modal Passive',
            context: 'Правила безпеки для нових співробітників.',
            sentence: 'Passwords ___ with anyone, even with IT support.',
            verb: 'must not / share',
            translation: 'Паролі не можна нікому передавати, навіть техпідтримці.',
            answers: ['must not be shared'],
            hint: 'Модальне + be + V3. Not стоїть одразу після модального.',
            explanation: 'Заборона щодо паролів → must not be shared (mustn\'t be shared).'
        },
        {
            id: 'w7',
            category: 'Трансформація',
            context: 'Кажеш друзям, що в тебе вкрали гаманець.',
            active: 'Someone has stolen my wallet!',
            sentence: 'My wallet ___!',
            translation: 'У мене вкрали гаманець!',
            answers: ['has been stolen'],
            hint: 'Час той самий: has stolen → has been + V3. Someone просто прибираємо.',
            explanation: 'Present Perfect лишається Present Perfect: has stolen → has been stolen. «By someone» додавати не треба.'
        },
        {
            id: 'w8',
            category: 'Трансформація',
            context: 'Розповідаєш, що в місті будують нову лінію метро.',
            active: 'They are building a new metro line in our city.',
            sentence: 'A new metro line ___ in our city.',
            translation: 'У нашому місті будують нову лінію метро.',
            answers: ['is being built'],
            hint: 'are building (Continuous) → is being + V3. Підмет тепер однина.',
            explanation: 'Процес триває → Continuous Passive. Line — однина, тому is being built.'
        },
        {
            id: 'w9',
            category: 'Трансформація',
            context: 'Менеджер учора розповів команді про зміни.',
            active: 'The manager told us about the changes yesterday.',
            sentence: 'We ___ about the changes yesterday.',
            translation: 'Нам учора розповіли про зміни.',
            answers: ['were told'],
            hint: 'Підмет — we → were + V3. tell – told – told.',
            explanation: 'Англійською підметом пасиву може стати людина: «нам розповіли» → we were told (а не «it was told to us»).'
        },
        {
            id: 'w10',
            category: 'Трансформація',
            context: 'Переказуєш, що люди кажуть про нового колегу.',
            active: 'People say that he is a genius.',
            sentence: 'He ___ to be a genius.',
            translation: 'Кажуть, він геній.',
            answers: ['is said'],
            hint: 'People say → he is said + to be…',
            explanation: 'Конструкція «He is said to be…» — нейтральний спосіб передати чутки.'
        },
        {
            id: 'w11',
            category: 'Have / Get something done',
            context: 'Екран телефона тріснув, сам ти його не полагодиш.',
            sentence: 'I need to ___ — the screen is cracked.',
            verb: 'get / my phone / fix',
            translation: 'Мені треба віддати телефон у ремонт — екран тріснув.',
            answers: ['get my phone fixed', 'have my phone fixed'],
            hint: 'get + об\'єкт + V3: хтось зробить це для тебе.',
            explanation: 'Полагодить майстер, ти лише організуєш → get my phone fixed (або have my phone fixed).'
        },
        {
            id: 'w12',
            category: 'Past Perfect Passive',
            context: 'Розповідаєш історію про пограбування банку.',
            sentence: 'By the time the police arrived, the money ___.',
            verb: 'already / take',
            translation: 'Коли приїхала поліція, гроші вже забрали.',
            answers: ['had already been taken', 'had been taken already'],
            hint: 'До іншої події в минулому → had been + V3. already — між had і been.',
            explanation: 'Гроші забрали ДО приїзду поліції → had already been taken.'
        },
        {
            id: 'w13',
            category: 'Питання',
            context: 'Питаєш колегу про квитки на конференцію.',
            sentence: '___ yet? — Yes, I booked them this morning.',
            verb: 'the tickets / book',
            translation: 'Квитки вже забронювали? — Так, я забронював їх зранку.',
            answers: ['Have the tickets been booked'],
            hint: 'yet + статус → Present Perfect. У питанні have виходить на початок.',
            explanation: 'Have + підмет + been + V3: Have the tickets been booked?'
        },
        {
            id: 'w14',
            category: 'be born',
            context: 'Розповідаєш про себе на співбесіді.',
            sentence: 'I ___ in Kharkiv, but I grew up in Kyiv.',
            verb: 'born',
            translation: 'Я народився в Харкові, але виріс у Києві.',
            answers: ['was born'],
            hint: '«Народитися» англійською — завжди пасив.',
            explanation: 'Be born — пасив за природою: I was born (а не I born).'
        },
        {
            id: 'w15',
            category: 'Заперечення',
            context: 'Пояснюєш, чому пропустив важливе оголошення.',
            sentence: 'I ___ to the meeting, so I missed the announcement.',
            verb: 'not / invite',
            translation: 'Мене не запросили на зустріч, тож я пропустив оголошення.',
            answers: ['was not invited'],
            hint: 'Минуле + пасив + заперечення → wasn\'t + V3.',
            explanation: 'Мене не запросили (у минулому) → was not invited / wasn\'t invited.'
        },
        {
            id: 'w16',
            category: 'should have been + V3',
            context: 'Ретро: баг дійшов до продакшну.',
            sentence: 'This bug ___ before the release.',
            verb: 'should / catch',
            translation: 'Цей баг мали знайти ще до релізу.',
            answers: ['should have been caught'],
            hint: 'Критика минулого → should have been + V3. catch – caught – caught.',
            explanation: 'Мали зробити, але не зробили → should have been caught.'
        },
        {
            id: 'w17',
            category: 'It is believed that…',
            context: 'Екскурсовод розповідає легенду про замок.',
            sentence: 'It ___ that the castle is haunted.',
            verb: 'believe',
            translation: 'Вважається, що в замку живуть привиди.',
            answers: ['is believed'],
            hint: 'It + is + V3 + that…',
            explanation: 'Безособова конструкція для загальної думки → It is believed that…'
        },
        {
            id: 'w18',
            category: 'be / get + V3',
            context: 'Пишеш другові з аеропорту.',
            sentence: 'My flight ___, so I\'m stuck in Warsaw.',
            verb: 'cancel',
            translation: 'Мій рейс скасували, тож я застряг у Варшаві.',
            answers: ['has been cancelled', 'was cancelled', 'got cancelled', 'has been canceled', 'was canceled', 'got canceled'],
            hint: 'Рейс не скасував себе сам → be + V3 (або розмовне get + V3).',
            explanation: 'Підходить і has been cancelled (новина, результат зараз), і was cancelled, і розмовне got cancelled. Cancelled — британський правопис, canceled — американський.'
        }
    ];

    EP.registerTopic({
        id: 'passive-voice',
        title: 'Passive Voice',
        brand: { main: 'Passive', accent: 'Voice' },
        subtitle: 'Пасив: коли важливо, що сталося, а не хто це зробив',
        footerTip: 'Порада: спершу спитай себе — чи важливо, <b>хто</b> це зробив? Якщо ні — пасив. Час показує <b>be</b>, а дієслово завжди у <b>V3</b>.',
        modules: ['overview', 'versus', 'trainer', 'write'],

        overview: {
            tabLabel: '🧭 Карта',
            intro: {
                label: '💡 Одна формула на всі часи',
                visual: ACTIVE_PASSIVE,
                html: [
                    '<b>be + V3</b>. Час показує тільки <b>be</b> (is / was / has been / will be / is being…), а третя форма дієслова не змінюється.',
                    'Пасив звучить природно, коли виконавець <b>невідомий, очевидний або неважливий</b>: <i>My bike was stolen</i>, а не <i>Someone stole my bike</i>.',
                    '<span class="text-sm text-slate-500 dark:text-slate-400"><i>by + виконавець</i> додаємо, лише коли це нова чи важлива інформація: <i>"1984" was written by Orwell</i>.</span>'
                ]
            },
            columns: [
                { id: 'simple', label: 'Факти й події', hint: 'Регулярно, колись або в майбутньому', tone: 'emerald' },
                { id: 'result', label: 'Результат і процес', hint: 'Вже зроблено або робиться саме зараз', tone: 'violet' },
                { id: 'special', label: 'Особливі конструкції', hint: 'Модальні, послуги, «кажуть що…»', tone: 'sky' }
            ],
            items: FORMS
        },

        versus: {
            tabLabel: '⚔️ Битва',
            title: '⚔️ Битва форм: де пасив найчастіше плутають',
            description: 'Обери пару і подивись, яке питання ставить собі носій мови.',
            pairs: VERSUS_PAIRS
        },

        trainer: {
            tabLabel: '🎯 Тренажер',
            filters: [
                { id: 'form', label: 'Форми пасиву', match: { type: 'form' } },
                { id: 'usage', label: 'Актив, пасив чи конструкція', match: { type: 'usage' } },
                { id: 'tricky', label: '🔥 Складні контрасти', match: { tricky: true } }
            ],
            questions: QUESTIONS_DB
        },

        write: {
            tabLabel: '✍️ Написати',
            intro: {
                label: '✍️ Тут ти не обираєш, а пишеш сам',
                html: [
                    'Впиши пропущену частину речення. Дієслово в дужках — підказка.',
                    'Великі літери, крапки й скорочення (<i>hasn\'t</i> = <i>has not</i>) не важливі, а от граматика — так: <i>was build</i> ≠ <i>was built</i>.'
                ]
            },
            tasks: WRITE_TASKS
        }
    });
})();
