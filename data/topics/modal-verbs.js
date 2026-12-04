/**
 * Topic: Modal Verbs.
 *
 * This file holds CONTENT ONLY. Rendering logic lives in assets/js/modules/*.
 * HTML fields (exampleEn, leftExample, rightExample, intro.html) are inserted as markup;
 * every other field is rendered as plain text.
 */
(function () {
    // Highlight styles (full class names so Tailwind can find them).
    const HL = 'text-amber-300 underline decoration-2 underline-offset-4';
    const MARK_LEFT = 'bg-sky-200 dark:bg-sky-900/80 dark:text-sky-200 px-1 rounded';
    const MARK_RIGHT = 'bg-emerald-200 dark:bg-emerald-900/80 dark:text-emerald-200 px-1 rounded';

    const md = text => `<span class="${HL}">${text}</span>`;
    const L = text => `<mark class="${MARK_LEFT}">${text}</mark>`;
    const R = text => `<mark class="${MARK_RIGHT}">${text}</mark>`;

    // Memory pictures (rendered by assets/js/core/visuals.js).
    const CERTAINTY = {
        type: 'scale', title: 'Шкала впевненості', from: 'Точно ні', to: 'Майже напевно', gradient: 'certainty',
        stops: [
            { label: "can't", note: '≈0%' }, { label: 'might / could', note: '≈30%' }, { label: 'may', note: '≈50%' },
            { label: 'should', note: '≈70%' }, { label: 'must', note: '≈95%' }
        ]
    };
    const CERTAINTY_PAST = {
        type: 'scale', title: 'Впевненість про минуле: модальне + have + V3', from: 'Точно ні', to: 'Майже напевно', gradient: 'certainty',
        stops: [
            { label: "can't have", note: '≈0%' }, { label: 'might have', note: '≈30%' },
            { label: 'may have', note: '≈50%' }, { label: 'must have', note: '≈95%' }
        ]
    };
    const OBLIGATION = {
        type: 'scale', title: 'Шкала обов\'язку', from: 'Не можна', to: 'Обов\'язково', gradient: 'strength',
        stops: [
            { label: "mustn't", note: 'заборонено' }, { label: "don't have to", note: 'на твій вибір' }, { label: 'should', note: 'раджу' },
            { label: 'have to', note: 'так вимагають' }, { label: 'must', note: 'я вимагаю' }
        ]
    };
    const POLITENESS = {
        type: 'scale', title: 'Шкала ввічливості', from: 'По-дружньому', to: 'Дуже ввічливо', gradient: 'politeness',
        stops: [
            { label: 'Can you…?', note: 'друзям' }, { label: 'Could you…?', note: 'колегам' },
            { label: 'Would you…?', note: 'клієнтам' }, { label: 'Would you mind…?', note: 'максимум' }
        ]
    };
    const ABILITY_TIME = {
        type: 'timeline', title: 'Вміння в часі',
        marks: [
            { kind: 'span', from: 4, to: 42, label: 'could swim — уміння загалом', tone: 'sky' },
            { kind: 'point', at: 30, label: 'was able to fix it — вдалося один раз', tone: 'emerald' },
            { kind: 'arrow', from: 52, to: 92, label: 'will be able to (не will can)', tone: 'violet' }
        ],
        caption: 'Загальне вміння в минулому — could. Один конкретний успіх — was able to / managed to.'
    };
    const SHOULD_HAVE_TIME = {
        type: 'timeline', title: 'Погляд назад на пропущений момент',
        marks: [
            { kind: 'point', at: 18, label: 'тоді: не зробив backup ✗', tone: 'rose' },
            { kind: 'arrow', from: 20, to: 50, label: 'зараз: шкодую', tone: 'amber' }
        ],
        caption: 'should have + V3 — момент уже минув, лишилися жаль чи критика.'
    };
    /** A scale with the given words highlighted. */
    const at = (scale, active, caption) => Object.assign({}, scale, { active }, caption ? { caption } : {});

    // -------------------------------------------------------------
    // 1. OVERVIEW: MODALS BY MEANING
    // -------------------------------------------------------------
    const ITEMS = [
        {
            id: 'must_deduction',
            column: 'now',
            visual: at(CERTAINTY, ['must'], 'Є докази — ти майже впевнений.'),
            name: 'must (висновок)',
            short: 'Майже напевно так',
            flow: [{ label: 'Впевненість', value: '≈95%' }, { label: 'Про що', value: 'зараз' }],
            formula: [
                { label: 'Стан', value: 'must + be / know / have…' },
                { label: 'Процес', value: 'must + be + V-ing' }
            ],
            essence: 'Логічний висновок з того, що бачиш чи знаєш: «напевно так і є».',
            nuance: 'Це не обов\'язок, а впевненість. «You must be tired» = ти, мабуть, утомився (бо працював 10 годин), а не «ти зобов\'язаний утомитися».',
            markers: ['must be', 'must know', 'must have (= мати)', 'I\'m sure that…'],
            scenarioTag: 'Очевидний висновок',
            exampleEn: `You've been testing the release all day — you ${md('must be')} exhausted.`,
            exampleUa: 'Ти весь день тестував реліз — мабуть, страшенно втомився.',
            exampleWhy: 'Є факт (цілий день роботи) → робимо впевнений висновок → must be.'
        },
        {
            id: 'might_may_could',
            column: 'now',
            visual: at(CERTAINTY, ['might / could', 'may'], 'Середина шкали: може так, а може ні.'),
            name: 'may / might / could',
            short: 'Можливо, 50 на 50',
            flow: [{ label: 'Впевненість', value: '≈30–50%' }, { label: 'Про що', value: 'зараз / майбутнє' }],
            formula: [
                { label: 'Ствердження', value: 'may / might / could + V' },
                { label: 'Заперечення', value: 'may not / might not + V' }
            ],
            essence: 'Можливо так, а можливо й ні — ти не впевнений.',
            nuance: 'Might — найчастіше в розмові, трохи менш упевнено, ніж may. Could теж «можливо», але в запереченні все змінюється: couldn\'t = неможливо (як can\'t), а might not = можливо, ні.',
            markers: ['maybe', 'perhaps', 'I\'m not sure', 'it depends'],
            scenarioTag: 'Непевний прогноз',
            exampleEn: `Take an umbrella — it ${md('might rain')} later.`,
            exampleUa: 'Візьми парасольку — пізніше може піти дощ.',
            exampleWhy: 'Дощ можливий, але не гарантований → might + V.'
        },
        {
            id: 'cant_deduction',
            column: 'now',
            visual: at(CERTAINTY, ["can't"], 'Протилежність must у висновках — can\'t, а не mustn\'t.'),
            name: "can't (висновок)",
            short: 'Точно ні, неможливо',
            flow: [{ label: 'Впевненість', value: '≈0%' }, { label: 'Про що', value: 'зараз' }],
            formula: [
                { label: 'Стан', value: "can't / couldn't + be" },
                { label: 'Не плутай', value: "mustn't = заборона!" }
            ],
            essence: 'Впевнений висновок «ні, такого не може бути».',
            nuance: 'Протилежність до must (висновок) — це can\'t, а НЕ mustn\'t. «That mustn\'t be Anna» звучить як «Анні заборонено бути Анною».',
            markers: ["can't be", "couldn't be", 'impossible', 'no way'],
            scenarioTag: 'Це неможливо',
            exampleEn: `That ${md("can't be")} Anna at the door — she's on holiday in Spain.`,
            exampleUa: 'Це не може бути Анна біля дверей — вона у відпустці в Іспанії.',
            exampleWhy: 'Ти знаєш факт, що виключає варіант → can\'t be.'
        },
        {
            id: 'should_expectation',
            column: 'now',
            visual: at(CERTAINTY, ['should'], 'Очікуєш, що так буде, бо все йде за планом.'),
            name: 'should (очікування)',
            short: 'Так має бути за планом',
            flow: [{ label: 'Впевненість', value: '≈70%' }, { label: 'Про що', value: 'майбутнє / зараз' }],
            formula: [
                { label: 'Очікування', value: 'should + V' },
                { label: 'Не так, як мало бути', value: "shouldn't + V / should have + V3" }
            ],
            essence: 'Те, на що логічно очікуєш, якщо все піде за планом.',
            nuance: 'Не порада, а прогноз: «збірка має бути готова за 10 хвилин». Менш упевнено, ніж will, але впевненіше, ніж might.',
            markers: ['should be ready', 'should arrive', 'by then', 'normally'],
            scenarioTag: 'Статус задачі',
            exampleEn: `The build ${md('should be')} ready in about ten minutes.`,
            exampleUa: 'Збірка має бути готова хвилин за десять.',
            exampleWhy: 'Так має бути за звичайного перебігу подій → should be.'
        },
        {
            id: 'must_have',
            column: 'past',
            visual: at(CERTAINTY_PAST, ['must have']),
            name: 'must have + V3',
            short: 'Напевно так було',
            flow: [{ label: 'Впевненість', value: '≈95%' }, { label: 'Про що', value: 'минуле' }],
            formula: [
                { label: 'Висновок про минуле', value: 'must have + V3' },
                { label: 'Процес у минулому', value: 'must have been + V-ing' }
            ],
            essence: 'Впевнений висновок про те, що сталося в минулому.',
            nuance: 'Тут must НЕ означає обов\'язок у минулому (для цього — had to). Must have done = «напевно, зробив».',
            markers: ['must have gone', 'must have forgotten', 'I\'m sure he…'],
            scenarioTag: 'Детектив',
            exampleEn: `The streets are wet. It ${md('must have rained')} at night.`,
            exampleUa: 'Вулиці мокрі. Мабуть, уночі йшов дощ.',
            exampleWhy: 'Бачимо наслідок зараз (мокрі вулиці) → висновок про минуле → must have + V3.'
        },
        {
            id: 'might_have',
            column: 'past',
            visual: at(CERTAINTY_PAST, ['might have', 'may have']),
            name: 'might / could have + V3',
            short: 'Можливо, так було (або могло бути)',
            flow: [{ label: 'Впевненість', value: '≈30–50%' }, { label: 'Про що', value: 'минуле' }],
            formula: [
                { label: 'Припущення', value: 'might / may / could have + V3' },
                { label: 'Могло, але не сталося', value: 'could have + V3' }
            ],
            essence: 'Припущення про минуле або те, що могло статися, але не сталося.',
            nuance: '«He might have missed the train» — можливо, запізнився. «You could have been hurt!» — могли травмуватися, але, на щастя, ні.',
            markers: ['might have missed', 'could have been', 'maybe he…'],
            scenarioTag: 'Чому він не прийшов?',
            exampleEn: `He ${md('might have missed')} the train — let's wait ten more minutes.`,
            exampleUa: 'Можливо, він не встиг на потяг — почекаймо ще десять хвилин.',
            exampleWhy: 'Ти не знаєш, що сталося, лише припускаєш → might have + V3.'
        },
        {
            id: 'cant_have',
            column: 'past',
            visual: at(CERTAINTY_PAST, ["can't have"]),
            name: "can't / couldn't have + V3",
            short: 'Точно не було',
            flow: [{ label: 'Впевненість', value: '≈0%' }, { label: 'Про що', value: 'минуле' }],
            formula: [
                { label: 'Висновок', value: "can't / couldn't have + V3" },
                { label: 'Подяка', value: "I couldn't have done it without you" }
            ],
            essence: 'Впевнений висновок, що в минулому такого не було.',
            nuance: 'Знову: не mustn\'t have. Популярна фраза подяки: «I couldn\'t have done it without you» — без тебе я б не впорався.',
            markers: ["can't have seen", "couldn't have known", 'impossible'],
            scenarioTag: 'Алібі',
            exampleEn: `She ${md("can't have seen")} my message — she hasn't been online since yesterday.`,
            exampleUa: 'Вона не могла бачити моє повідомлення — її немає онлайн з учорашнього дня.',
            exampleWhy: 'Факт (офлайн) виключає варіант → can\'t have + V3.'
        },
        {
            id: 'should_have',
            column: 'past',
            visual: SHOULD_HAVE_TIME,
            name: 'should have + V3',
            short: 'Варто було, але не зробили',
            flow: [{ label: 'Що було', value: 'не зробили' }, { label: 'Тон', value: 'жаль / критика' }],
            formula: [
                { label: 'Жаль', value: 'should have + V3' },
                { label: 'Не варто було', value: "shouldn't have + V3" }
            ],
            essence: 'Жаль чи критика: правильно було б зробити інакше.',
            nuance: 'Головна фраза ретроспектив. «I should have backed up» — не зробив і шкодую. «You shouldn\'t have told him» — розповів, і даремно.',
            markers: ['should have known', 'should have asked', "shouldn't have said"],
            scenarioTag: 'Ретро',
            exampleEn: `My laptop died. I ${md('should have backed up')} my files!`,
            exampleUa: 'Ноутбук помер. Треба було зробити резервну копію!',
            exampleWhy: 'Резервної копії немає — жаль про минуле → should have + V3.'
        },
        {
            id: 'must_have_to',
            column: 'obligation',
            visual: at(OBLIGATION, ['have to', 'must'], 'must — вимагаєш ти (або письмове правило), have to — вимагають обставини.'),
            name: 'must / have to',
            short: 'Треба, обов\'язково',
            flow: [{ label: 'must', value: 'я так вважаю / правило' }, { label: 'have to', value: 'так склалося' }],
            formula: [
                { label: 'Зараз', value: 'must / have to + V' },
                { label: 'Минуле / майбутнє', value: 'had to / will have to + V' }
            ],
            essence: 'Обов\'язок або необхідність.',
            nuance: 'Must — внутрішнє переконання або письмове правило; have to — зовнішні обставини, і в розмові він звучить природніше. У must немає минулого: вчора — тільки had to.',
            markers: ['have to', 'had to', 'will have to', 'must (rules, signs)'],
            scenarioTag: 'Інцидент на проді',
            exampleEn: `Yesterday I ${md('had to')} stay late because of a production incident.`,
            exampleUa: 'Учора мені довелося затриматися через інцидент на проді.',
            exampleWhy: 'Обов\'язок у минулому → had to (must had не існує).'
        },
        {
            id: 'mustnt_dont_have_to',
            column: 'obligation',
            visual: at(OBLIGATION, ["mustn't", "don't have to"], 'Сусіди на шкалі, але протилежні за змістом: mustn\'t — заборона, don\'t have to — свобода вибору.'),
            name: "mustn't vs don't have to",
            short: 'Заборонено ≠ не обов\'язково',
            flow: [{ label: "mustn't", value: 'не можна!' }, { label: "don't have to", value: 'можна не робити' }],
            formula: [
                { label: 'Заборона', value: "mustn't / can't + V" },
                { label: 'Немає потреби', value: "don't have to / don't need to / needn't + V" }
            ],
            essence: 'Дві зовсім різні речі: заборона і відсутність обов\'язку.',
            nuance: 'Найпоширеніша пастка: «You mustn\'t come» = тобі заборонено приходити. Якщо хочеш сказати «можеш не приходити» — «You don\'t have to come».',
            markers: ["mustn't", "can't", "don't have to", "needn't"],
            scenarioTag: 'Вихідний',
            exampleEn: `It's Saturday — I ${md("don't have to")} get up early.`,
            exampleUa: 'Сьогодні субота — мені не треба рано вставати.',
            exampleWhy: 'Вставати рано можна, але не обов\'язково → don\'t have to.'
        },
        {
            id: 'should_advice',
            column: 'obligation',
            visual: at(OBLIGATION, ['should']),
            name: 'should / ought to / had better',
            short: 'Порада і попередження',
            flow: [{ label: 'should', value: 'порада' }, { label: 'had better', value: 'інакше буде погано' }],
            formula: [
                { label: 'Порада', value: 'should / ought to + V' },
                { label: 'Попередження', value: "had better ('d better) + V" }
            ],
            essence: 'Що варто зробити. Had better — коли є ризик неприємних наслідків.',
            nuance: 'Had better — про конкретну ситуацію зараз, без to і з V: «You\'d better leave now». Звучить наполегливо, тому не для ввічливих порад начальнику.',
            markers: ['you should', 'you ought to', "you'd better", 'if I were you'],
            scenarioTag: 'Дружня порада',
            exampleEn: `You've been coughing for a week — you ${md('should see')} a doctor.`,
            exampleUa: 'Ти кашляєш уже тиждень — тобі варто піти до лікаря.',
            exampleWhy: 'Порада → should + V (без to).'
        },
        {
            id: 'ability',
            column: 'ability',
            visual: ABILITY_TIME,
            name: 'can / could / be able to',
            short: 'Вміння і можливість',
            flow: [{ label: 'Зараз', value: 'can' }, { label: 'Минуле / майбутнє', value: 'could / will be able to' }],
            formula: [
                { label: 'Вміння', value: 'can / could + V (без to!)' },
                { label: 'Інші часи', value: 'will be able to / have been able to' }
            ],
            essence: 'Вміння, можливість, здатність щось зробити.',
            nuance: 'Could — загальне вміння в минулому («I could swim at five»). Для одного конкретного успіху — was able to / managed to. У can немає майбутнього: will be able to, не «will can».',
            markers: ['can', 'could', 'was able to', 'managed to', 'will be able to'],
            scenarioTag: 'Складний баг',
            exampleEn: `It took hours, but I ${md('was able to')} find the root cause.`,
            exampleUa: 'Це забрало години, але я таки знайшов першопричину.',
            exampleWhy: 'Один конкретний успіх у минулому → was able to (could тут звучить як загальне вміння).'
        },
        {
            id: 'requests',
            column: 'ability',
            visual: at(POLITENESS, ['Could you…?', 'Would you…?'], 'Could you…? — безпечний вибір майже для всіх ситуацій.'),
            name: 'Could you…? / May I…?',
            short: 'Ввічливі прохання й дозвіл',
            flow: [{ label: 'Прохання', value: 'Could / Would you…?' }, { label: 'Дозвіл', value: 'Can / May I…?' }],
            formula: [
                { label: 'Прохання', value: 'Could you / Would you mind + V-ing…?' },
                { label: 'Дозвіл', value: 'Can I / Could I / May I + V…?' }
            ],
            essence: 'Як попросити або спитати дозволу так, щоб звучало ввічливо.',
            nuance: 'Can you…? — нормально з друзями. Could you…? — універсально ввічливо. May you…? — так не кажуть: may тільки з I / we. Після «Would you mind» — дієслово з -ing.',
            markers: ['Could you…?', 'Would you mind…?', 'May I…?', 'Can I…?'],
            scenarioTag: 'Прохання до колеги',
            exampleEn: `${md('Could you')} take a look at my pull request when you have a minute?`,
            exampleUa: 'Можеш глянути мій pull request, коли буде хвилинка?',
            exampleWhy: 'Ввічливе прохання до колеги → Could you + V.'
        }
    ];

    // -------------------------------------------------------------
    // 2. VERSUS: COMMON CONFUSIONS
    // -------------------------------------------------------------
    const VERSUS_PAIRS = [
        {
            id: 'mustnt_vs_dont_have_to',
            visual: at(OBLIGATION, ["mustn't", "don't have to"]),
            title: "mustn't vs don't have to",
            subtitle: 'Заборонено чи просто не обов\'язково?',
            leftName: "mustn't",
            leftTag: 'Заборона',
            leftRule: 'Цього робити не можна. Порушення — проблема.',
            leftExample: `You ${L("mustn't")} share your password with anyone.`,
            leftUa: 'Не можна нікому повідомляти свій пароль.',
            rightName: "don't have to",
            rightTag: 'Немає потреби',
            rightRule: 'Обов\'язку немає: хочеш — роби, не хочеш — не роби.',
            rightExample: `You ${R("don't have to")} wear a suit — the dress code is casual.`,
            rightUa: 'Костюм вдягати не обов\'язково — дрес-код вільний.',
            lifehack: 'Підстав «можна не…». Якщо зміст той самий — don\'t have to. Якщо «не можна» — mustn\'t (або can\'t). Українське «не треба» буває і тим, і тим, тому тут найбільше помилок.'
        },
        {
            id: 'must_vs_have_to',
            visual: at(OBLIGATION, ['have to', 'must']),
            title: 'must vs have to',
            subtitle: 'Мій обов\'язок чи обставини?',
            leftName: 'must',
            leftTag: 'Внутрішнє / правило',
            leftRule: 'Ти сам вважаєш це обов\'язковим, або це офіційне письмове правило.',
            leftExample: `I ${L('must')} call my mum — I haven't spoken to her for ages.`,
            leftUa: 'Я мушу подзвонити мамі — давно з нею не говорив.',
            rightName: 'have to',
            rightTag: 'Зовнішні обставини',
            rightRule: 'Так склалося: графік, начальник, закон. У розмові — найчастіший варіант.',
            rightExample: `I ${R('have to')} start at 7 AM — that's the company's schedule.`,
            rightUa: 'Мені доводиться починати о 7 ранку — такий графік у компанії.',
            lifehack: 'Сумніваєшся — кажи have to: це майже завжди правильно. А в минулому інших варіантів і немає: had to.'
        },
        {
            id: 'must_vs_cant',
            visual: at(CERTAINTY, ['can\'t', 'must'], 'Протилежні кінці однієї шкали.'),
            title: "must vs can't (висновки)",
            subtitle: 'Напевно так чи точно ні?',
            leftName: 'must',
            leftTag: '≈95% так',
            leftRule: 'Факти вказують, що це правда.',
            leftExample: `The lights are on — they ${L('must be')} at home.`,
            leftUa: 'Світло горить — мабуть, вони вдома.',
            rightName: "can't",
            rightTag: '≈0% — ні',
            rightRule: 'Факти виключають цей варіант. Не mustn\'t!',
            rightExample: `They ${R("can't be")} at home — their car isn't here.`,
            rightUa: 'Не може бути, що вони вдома — їхньої машини немає.',
            lifehack: 'Висновок «так» → must; висновок «ні» → can\'t. Mustn\'t — тільки заборона, для припущень його не використовують.'
        },
        {
            id: 'might_vs_must',
            visual: at(CERTAINTY, ['might / could', 'must']),
            title: 'might vs must',
            subtitle: 'Наскільки ти впевнений?',
            leftName: 'might',
            leftTag: 'Можливо',
            leftRule: 'Один з варіантів, ти не знаєш напевно.',
            leftExample: `He ${L('might be')} stuck in traffic.`,
            leftUa: 'Можливо, він застряг у заторі.',
            rightName: 'must',
            rightTag: 'Майже напевно',
            rightRule: 'Факти не залишають іншого пояснення.',
            rightExample: `He ${R('must be')} stuck in traffic — he texted me from the highway an hour ago.`,
            rightUa: 'Він, напевно, застряг у заторі — годину тому писав мені з траси.',
            lifehack: 'Обирай модальне за «шкалою впевненості»: can\'t → might → may → should → must. Носії мови дуже чутливі до цього: «You must be wrong» звучить значно різкіше, ніж «You might be wrong».'
        },
        {
            id: 'could_vs_was_able_to',
            visual: ABILITY_TIME,
            title: 'could vs was able to',
            subtitle: 'Загальне вміння чи конкретний успіх?',
            leftName: 'could',
            leftTag: 'Загальне вміння',
            leftRule: 'Що ти вмів робити взагалі в певний період минулого.',
            leftExample: `When I was ten, I ${L('could')} swim really well.`,
            leftUa: 'У десять років я дуже добре плавав.',
            rightName: 'was able to / managed to',
            rightTag: 'Конкретний успіх',
            rightRule: 'Одна конкретна ситуація, де ти впорався (часто попри труднощі).',
            rightExample: `The sea was rough, but I ${R('was able to')} swim back to the shore.`,
            rightUa: 'Море штормило, але я зумів допливти до берега.',
            lifehack: 'Чи можна замінити на «зумів, упорався»? Тоді was able to / managed to. У запереченні різниці немає: couldn\'t і wasn\'t able to — обидва правильні.'
        },
        {
            id: 'should_have_vs_must_have',
            visual: [at(CERTAINTY_PAST, ['must have']), SHOULD_HAVE_TIME],
            title: 'should have vs must have',
            subtitle: 'Жаль про минуле чи висновок про нього?',
            leftName: 'should have + V3',
            leftTag: 'Жаль / критика',
            leftRule: 'Правильно було б зробити, але не зробили.',
            leftExample: `You ${L('should have told')} me about the bug earlier.`,
            leftUa: 'Треба було сказати мені про баг раніше.',
            rightName: 'must have + V3',
            rightTag: 'Висновок',
            rightRule: 'Ми впевнені, що це сталося.',
            rightExample: `You ${R('must have told')} him — he already knows everything.`,
            rightUa: 'Ти, мабуть, йому розповів — він уже все знає.',
            lifehack: 'should have — оцінка («так було б правильно»), must have — детектив («так, напевно, і було»).'
        }
    ];

    // -------------------------------------------------------------
    // 3. TRAINER QUESTIONS (24 REAL-LIFE SITUATIONS)
    // -------------------------------------------------------------
    const QUESTIONS_DB = [
        {
            id: 1, type: 'deduction', tricky: false,
            category: 'must (висновок)',
            context: 'Колега весь день без перерви тестував реліз.',
            sentence: 'You ___ be exhausted — go home and rest!',
            translation: 'Ти, мабуть, страшенно втомився — йди додому відпочивай!',
            options: ['must', "can't", 'have to', 'should to'],
            correct: 0,
            tenseName: 'must (deduction)',
            explanation: 'Є факт (цілий день роботи) → впевнений висновок → must be. Have to тут означало б обов\'язок утомитися.',
            visualHint: '[Факт: 10 годин роботи] ──▶ [Висновок ≈95%]'
        },
        {
            id: 2, type: 'deduction', tricky: true,
            category: "can't (висновок)",
            context: 'Хтось дзвонить у двері. Ти точно знаєш, що Анна у відпустці в Іспанії.',
            sentence: 'That ___ be Anna — she\'s in Spain this week.',
            translation: 'Це не може бути Анна — вона цього тижня в Іспанії.',
            options: ["mustn't", "can't", "doesn't have to", "needn't"],
            correct: 1,
            tenseName: "can't (deduction)",
            explanation: 'Висновок «точно ні» → can\'t. Mustn\'t — це заборона, а don\'t have to / needn\'t — відсутність обов\'язку.',
            visualHint: '[Анна в Іспанії] ──▶ [≈0%: це не вона]'
        },
        {
            id: 3, type: 'deduction', tricky: false,
            category: 'might (можливість)',
            context: 'Прогноз обіцяє 40% ймовірності дощу.',
            sentence: 'Take an umbrella — it ___ rain later.',
            translation: 'Візьми парасольку — пізніше може піти дощ.',
            options: ['must', 'might', 'has to', "can't"],
            correct: 1,
            tenseName: 'might',
            explanation: '40% — це «можливо», а не «напевно» → might. Must означав би, що ти майже впевнений.',
            visualHint: '[Шанс ≈40%] ──▶ might'
        },
        {
            id: 4, type: 'deduction', tricky: false,
            category: 'must have + V3',
            context: 'Вранці бачиш, що вулиці мокрі.',
            sentence: 'The streets are wet. It ___ rained at night.',
            translation: 'Вулиці мокрі. Мабуть, уночі йшов дощ.',
            options: ['must have', 'should have', "can't have", 'had to'],
            correct: 0,
            tenseName: 'must have + V3',
            explanation: 'Висновок про минуле з наслідку, який бачиш зараз → must have + V3. Should have — жаль, had to — обов\'язок.',
            visualHint: '[Уночі: дощ?] ──▶ [Зараз: мокро] ⇒ must have'
        },
        {
            id: 5, type: 'deduction', tricky: true,
            category: "can't have + V3",
            context: 'Чекаєш відповіді від колеги, але вона офлайн з учорашнього дня.',
            sentence: 'She ___ seen my message — she hasn\'t been online since yesterday.',
            translation: 'Вона не могла бачити моє повідомлення — її немає онлайн з учора.',
            options: ["can't have", "mustn't have", "shouldn't have", "didn't have to"],
            correct: 0,
            tenseName: "can't have + V3",
            explanation: 'Впевнений висновок «точно ні» про минуле → can\'t have + V3. Mustn\'t have для висновків не вживають.',
            visualHint: '[Офлайн з учора] ──▶ [≈0%: не бачила]'
        },
        {
            id: 6, type: 'deduction', tricky: true,
            category: 'might have + V3',
            context: 'Друг не прийшов на зустріч і не відповідає. Ти не знаєш, що сталося.',
            sentence: 'He ___ missed the train — let\'s wait ten more minutes.',
            translation: 'Можливо, він не встиг на потяг — почекаймо ще десять хвилин.',
            options: ['might have', 'must have', 'should have', "can't have"],
            correct: 0,
            tenseName: 'might have + V3',
            explanation: 'Ти лише припускаєш один з варіантів → might have + V3. Must have — якби ти мав докази (наприклад, бачив повідомлення про скасований потяг).',
            visualHint: '[Невідомо, чому] ──▶ [≈40%: потяг?]'
        },
        {
            id: 7, type: 'deduction', tricky: true,
            category: 'should (очікування)',
            context: 'Девопс каже, що збірка майже завершилась.',
            sentence: 'The build ___ be ready in about ten minutes.',
            translation: 'Збірка має бути готова хвилин за десять.',
            options: ['should', 'must', 'has to', 'can'],
            correct: 0,
            tenseName: 'should (expectation)',
            explanation: 'Очікування «за планом» → should be. Must be — висновок про теперішнє, has to — обов\'язок, can — загальна можливість.',
            visualHint: '[Зараз] ──10 хв──▶ [Очікуємо: готово]'
        },
        {
            id: 8, type: 'obligation', tricky: false,
            category: 'should have + V3',
            context: 'Ноутбук зламався, а резервної копії немає.',
            sentence: 'I ___ backed up my files!',
            translation: 'Треба було зробити резервну копію файлів!',
            options: ['should have', 'must have', 'could', 'had to'],
            correct: 0,
            tenseName: 'should have + V3',
            explanation: 'Жаль про те, що не зробив → should have + V3. Must have backed up = «напевно, я зробив копію» — протилежний зміст.',
            visualHint: '[Копії не зробив ✗] ──▶ [Зараз: жаль]'
        },
        {
            id: 9, type: 'obligation', tricky: true,
            category: "mustn't (заборона)",
            context: 'Інструктаж з безпеки для нових співробітників.',
            sentence: 'You ___ share your password with anyone, even IT support.',
            translation: 'Не можна нікому повідомляти свій пароль, навіть техпідтримці.',
            options: ["mustn't", "don't have to", "needn't", 'might not'],
            correct: 0,
            tenseName: "mustn't",
            explanation: 'Це заборона → mustn\'t. Don\'t have to / needn\'t означали б «можеш не ділитися, якщо не хочеш».',
            visualHint: '[Пароль] ──✗ заборонено──▶ [будь-кому]'
        },
        {
            id: 10, type: 'obligation', tricky: true,
            category: "don't have to (немає потреби)",
            context: 'Субота, на роботу не треба.',
            sentence: 'It\'s Saturday — I ___ get up early.',
            translation: 'Сьогодні субота — мені не треба рано вставати.',
            options: ["don't have to", "mustn't", "can't", 'might not'],
            correct: 0,
            tenseName: "don't have to",
            explanation: 'Немає обов\'язку, але й не заборонено → don\'t have to. «I mustn\'t get up early» = мені заборонено рано вставати.',
            visualHint: '[Субота] ──▶ [обов\'язку немає]'
        },
        {
            id: 11, type: 'obligation', tricky: true,
            category: 'had to (обов\'язок у минулому)',
            context: 'Учора через інцидент на проді довелося затриматися після роботи.',
            sentence: 'Yesterday I ___ stay late because of a production incident.',
            translation: 'Учора мені довелося затриматися через інцидент на проді.',
            options: ['had to', 'must', 'must have', 'should'],
            correct: 0,
            tenseName: 'had to',
            explanation: 'У must немає минулої форми → had to. «I must have stayed late» = «мабуть, я затримався» (висновок, а не обов\'язок).',
            visualHint: '[Учора: інцидент] ──▶ [довелося лишитися]'
        },
        {
            id: 12, type: 'obligation', tricky: false,
            category: 'have to (питання)',
            context: 'Питаєш нового знайомого про правила в його компанії.',
            sentence: 'Do you ___ wear a uniform at work?',
            translation: 'Вам треба носити форму на роботі?',
            options: ['have to', 'must', 'should to', 'need'],
            correct: 0,
            tenseName: 'have to',
            explanation: 'Питання з do → have to (Do you have to…?). «Do you must» не існує; need після do потребує to (Do you need to…?).',
            visualHint: '[Правила компанії?] ──▶ have to'
        },
        {
            id: 13, type: 'obligation', tricky: false,
            category: 'should (порада)',
            context: 'Друг кашляє вже тиждень і не йде до лікаря.',
            sentence: 'You ___ see a doctor about that cough.',
            translation: 'Тобі варто піти до лікаря з цим кашлем.',
            options: ['should', 'must have', 'might', 'would'],
            correct: 0,
            tenseName: 'should (advice)',
            explanation: 'Порада → should + V. Might = «можливо, ти підеш» — це не порада.',
            visualHint: '[Проблема] ──порада──▶ [лікар]'
        },
        {
            id: 14, type: 'obligation', tricky: true,
            category: 'had better',
            context: 'Колега затримується, а за 10 хвилин зустріч з клієнтом.',
            sentence: 'You\'d better ___ now, or you\'ll miss the meeting.',
            translation: 'Краще виходь зараз, інакше пропустиш зустріч.',
            options: ['leave', 'to leave', 'leaving', 'left'],
            correct: 0,
            tenseName: 'had better + V',
            explanation: 'Had better (\'d better) — як модальне: після нього інфінітив без to. Це попередження про наслідки.',
            visualHint: '[Зараз: виходь] ──інакше──▶ [запізнення]'
        },
        {
            id: 15, type: 'ability', tricky: true,
            category: 'can + V (без to)',
            context: 'Розповідаєш на співбесіді про мови, якими володієш.',
            sentence: 'I can ___ Spanish quite well.',
            translation: 'Я досить добре розмовляю іспанською.',
            options: ['speak', 'to speak', 'speaking', 'spoke'],
            correct: 0,
            tenseName: 'can + V',
            explanation: 'Після модальних (can, must, should, might…) — інфінітив без to. «Can to speak» — типова помилка.',
            visualHint: 'can + V (без to)'
        },
        {
            id: 16, type: 'ability', tricky: true,
            category: 'was able to (конкретний успіх)',
            context: 'Минулого тижня ти довго шукав причину складного бага — і знайшов.',
            sentence: 'It took hours, but I ___ find the root cause.',
            translation: 'Це забрало години, але я таки знайшов першопричину.',
            options: ['was able to', 'could', 'can', 'might'],
            correct: 0,
            tenseName: 'was able to',
            explanation: 'Один конкретний успіх у минулому → was able to / managed to. Could у ствердженні — загальне вміння («I could swim at five»).',
            visualHint: '[Години пошуку] ──▶ [✓ знайшов]'
        },
        {
            id: 17, type: 'ability', tricky: false,
            category: 'could (вміння в минулому)',
            context: 'Згадуєш дитинство: ти добре плавав.',
            sentence: 'When I was ten, I ___ swim really well.',
            translation: 'У десять років я дуже добре плавав.',
            options: ['could', 'can', 'must', 'should'],
            correct: 0,
            tenseName: 'could (past ability)',
            explanation: 'Загальне вміння в минулому → could.',
            visualHint: '[Дитинство: вміння]'
        },
        {
            id: 18, type: 'ability', tricky: false,
            category: 'Could you…? (прохання)',
            context: 'Просиш колегу з іншого відділу, з яким ще не знайомий, про допомогу.',
            sentence: '___ you help me with this report, please?',
            translation: 'Чи не могли б ви допомогти мені з цим звітом?',
            options: ['Could', 'Must', 'Should', 'May'],
            correct: 0,
            tenseName: 'Could you…?',
            explanation: 'Ввічливе прохання → Could you…? May з you не вживають (May I…? — так, May you…? — ні).',
            visualHint: '[Я] ──ввічливо просить──▶ [колега]'
        },
        {
            id: 19, type: 'ability', tricky: false,
            category: 'May I…? (дозвіл)',
            context: 'На співбесіді хочеш попросити дозволу поставити запитання.',
            sentence: '___ I ask a question about the team structure?',
            translation: 'Можна поставити запитання про структуру команди?',
            options: ['May', 'Must', 'Would', 'Will'],
            correct: 0,
            tenseName: 'May I…?',
            explanation: 'Формальне прохання про дозвіл → May I…? (або Could I…? / Can I…?).',
            visualHint: '[Я] ──прошу дозволу──▶ [інтерв\'юер]'
        },
        {
            id: 20, type: 'ability', tricky: true,
            category: 'will be able to',
            context: 'Обіцяєш колезі допомогти, коли повернешся з відпустки.',
            sentence: 'I ___ help you next week, after my holiday.',
            translation: 'Я зможу допомогти тобі наступного тижня, після відпустки.',
            options: ['will be able to', 'will can', 'can to', 'could to'],
            correct: 0,
            tenseName: 'will be able to',
            explanation: 'У can немає майбутньої форми → will be able to. Два модальних поспіль (will can) не ставлять.',
            visualHint: '[Відпустка] ──▶ [Наступний тиждень: зможу]'
        },
        {
            id: 21, type: 'obligation', tricky: true,
            category: "needn't have + V3",
            context: 'Ти поспішав на зустріч, а її, як виявилося, скасували.',
            sentence: 'I ___ rushed — the meeting was cancelled.',
            translation: 'Даремно я поспішав — зустріч скасували.',
            options: ["needn't have", "mustn't have", "can't have", "shouldn't"],
            correct: 0,
            tenseName: "needn't have + V3",
            explanation: 'Зробив, але не треба було → needn\'t have + V3. Can\'t have rushed = «не може бути, що я поспішав».',
            visualHint: '[Поспішав ✓] ──▶ [Зустрічі немає: даремно]'
        },
        {
            id: 22, type: 'deduction', tricky: false,
            category: 'could have + V3',
            context: 'Друг розповідає, що ледь не впав з велосипеда на швидкості.',
            sentence: 'Be careful! You ___ been badly hurt.',
            translation: 'Будь обережним! Ти міг сильно травмуватися.',
            options: ['could have', 'must have', 'should have', 'had to'],
            correct: 0,
            tenseName: 'could have + V3',
            explanation: 'Могло статися, але не сталося → could have + V3. Must have been hurt = «ти, напевно, травмувався».',
            visualHint: '[Падіння?] ──▶ [Могло бути погано, але ні]'
        },
        {
            id: 23, type: 'deduction', tricky: false,
            category: 'may not (можливо, ні)',
            context: 'Ти погано почуваєшся і не впевнений, чи прийдеш на вечірку.',
            sentence: 'I ___ come to the party — I\'m not feeling well.',
            translation: 'Можливо, я не прийду на вечірку — погано почуваюся.',
            options: ['may not', "mustn't", "don't have to", "can't have"],
            correct: 0,
            tenseName: 'may not',
            explanation: 'Невпевненість «можливо, ні» → may not / might not. Mustn\'t = тобі заборонено.',
            visualHint: '[≈50%: не прийду]'
        },
        {
            id: 24, type: 'obligation', tricky: false,
            category: "don't need to",
            context: 'Запрошуєш друзів у гості, їжі вистачить на всіх.',
            sentence: 'You ___ bring anything — we have plenty of food.',
            translation: 'Нічого не треба приносити — їжі в нас вдосталь.',
            options: ["don't need to", "mustn't", "can't", "shouldn't to"],
            correct: 0,
            tenseName: "don't need to",
            explanation: 'Немає потреби → don\'t need to (= don\'t have to). Mustn\'t / can\'t — заборона, гостей це б образило.',
            visualHint: '[Їжа є] ──▶ [приносити не обов\'язково]'
        }
    ];

    // -------------------------------------------------------------
    // 4. WRITE IT YOURSELF (typed answers)
    // -------------------------------------------------------------
    const WRITE_TASKS = [
        {
            id: 'w1',
            category: 'must (висновок)',
            context: 'Колега програмує вже десять годин поспіль.',
            sentence: 'You\'ve been coding for ten hours. You ___ tired.',
            verb: 'must / be',
            translation: 'Ти програмуєш уже десять годин. Ти, мабуть, утомився.',
            answers: ['must be'],
            hint: 'Впевнений висновок → must + V.',
            explanation: 'Факт (10 годин) → висновок ≈95% → must be.'
        },
        {
            id: 'w2',
            category: "can't (висновок)",
            context: 'Хтось схожий на Тома проходить повз, але Том зараз у Канаді.',
            sentence: 'That ___ Tom — he\'s in Canada now.',
            verb: "can't / be",
            translation: 'Це не може бути Том — він зараз у Канаді.',
            answers: ["can't be"],
            hint: 'Висновок «точно ні» → can\'t + V (не mustn\'t).',
            explanation: 'Факт виключає варіант → can\'t be (або cannot be).'
        },
        {
            id: 'w3',
            category: 'must have + V3',
            context: 'Об 11 вечора в сусідів вимкнене світло.',
            sentence: 'The lights are off. They ___ to bed.',
            verb: 'must / go',
            translation: 'Світло вимкнене. Мабуть, вони вже лягли спати.',
            answers: ['must have gone'],
            hint: 'Висновок про минуле → must have + V3. go – went – gone.',
            explanation: 'Бачимо наслідок зараз → висновок про минуле → must have gone.'
        },
        {
            id: 'w4',
            category: 'might have + V3',
            context: 'Не можеш знайти ключі й не пам\'ятаєш, де їх залишив.',
            sentence: 'I can\'t find my keys. I ___ them at the office.',
            verb: 'might / leave',
            translation: 'Не можу знайти ключі. Можливо, я залишив їх в офісі.',
            answers: ['might have left', 'may have left', 'could have left'],
            hint: 'Припущення про минуле → might have + V3. leave – left – left.',
            explanation: 'Один із можливих варіантів → might have left (may / could have left теж підходять).'
        },
        {
            id: 'w5',
            category: "don't have to",
            context: 'Пояснюєш новачкові дрес-код в офісі.',
            sentence: 'You ___ wear a suit — the dress code is casual.',
            verb: 'not / have to',
            translation: 'Костюм вдягати не обов\'язково — дрес-код вільний.',
            answers: ["don't have to", "don't need to"],
            hint: 'Немає обов\'язку (але й не заборонено) → don\'t have to.',
            explanation: 'Можна і в костюмі, але не обов\'язково → don\'t have to. Mustn\'t означало б заборону.'
        },
        {
            id: 'w6',
            category: "mustn't (заборона)",
            context: 'Табличка в лікарні.',
            sentence: 'You ___ smoke here — it\'s a hospital.',
            verb: 'not / must',
            translation: 'Тут не можна курити — це лікарня.',
            answers: ["mustn't", "can't", 'are not allowed to'],
            hint: 'Заборона → mustn\'t + V.',
            explanation: 'Заборона → mustn\'t (у розмові часто can\'t).'
        },
        {
            id: 'w7',
            category: 'should have + V3',
            context: 'Квитки на концерт уже розпродали, а ти відкладав купівлю.',
            sentence: 'I ___ the tickets earlier — now they\'re sold out.',
            verb: 'should / buy',
            translation: 'Треба було купити квитки раніше — тепер їх розпродали.',
            answers: ['should have bought'],
            hint: 'Жаль про минуле → should have + V3. buy – bought – bought.',
            explanation: 'Не купив і шкодуєш → should have bought.'
        },
        {
            id: 'w8',
            category: "couldn't / wasn't able to",
            context: 'Розповідаєш про попередню роботу з суворими правилами.',
            sentence: 'At my last job, I ___ work from home — it wasn\'t allowed.',
            verb: 'not / can',
            translation: 'На попередній роботі я не міг працювати з дому — це було заборонено.',
            answers: ["couldn't", "wasn't able to"],
            hint: 'Минуле від can\'t → couldn\'t.',
            explanation: 'Неможливість у минулому → couldn\'t (або wasn\'t able to — у запереченні обидва варіанти правильні).'
        },
        {
            id: 'w9',
            category: 'will be able to',
            context: 'Підбадьорюєш друга перед іспитом.',
            sentence: 'Don\'t worry — if you prepare, you ___ the exam.',
            verb: 'be able to / pass',
            translation: 'Не хвилюйся — якщо підготуєшся, ти зможеш скласти іспит.',
            answers: ['will be able to pass'],
            hint: 'Майбутнє від can → will be able to + V.',
            explanation: 'У can немає майбутнього → will be able to pass.'
        },
        {
            id: 'w10',
            category: 'Would you mind…?',
            context: 'У кімнаті душно, просиш колегу біля вікна.',
            sentence: '___ the window, please?',
            verb: 'would / you / mind / open',
            translation: 'Чи не могли б ви відчинити вікно?',
            answers: ['Would you mind opening'],
            hint: 'Would you mind + V-ing…?',
            explanation: 'Після mind — дієслово з -ing: Would you mind opening…?'
        },
        {
            id: 'w11',
            category: 'have to',
            context: 'Потяг відходить за п\'ять хвилин.',
            sentence: 'We ___ hurry — the train leaves in five minutes.',
            verb: 'have to',
            translation: 'Нам треба поспішати — потяг відходить за п\'ять хвилин.',
            answers: ['have to', 'must', 'need to'],
            hint: 'Обов\'язок через обставини → have to + V.',
            explanation: 'Обставини (розклад) змушують → have to (must і need to теж підходять).'
        },
        {
            id: 'w12',
            category: 'had to',
            context: 'Розповідаєш, чому вчора пропустив тренування.',
            sentence: 'Yesterday I ___ work late, so I missed my workout.',
            verb: 'have to',
            translation: 'Учора мені довелося працювати допізна, тож я пропустив тренування.',
            answers: ['had to'],
            hint: 'Обов\'язок у минулому → had to (у must минулого немає).',
            explanation: 'Must had не існує — для минулого тільки had to.'
        },
        {
            id: 'w13',
            category: 'should (порада)',
            context: 'Друг скаржиться на кашель, що не минає вже тиждень.',
            sentence: 'You ___ a doctor about that cough.',
            verb: 'should / see',
            translation: 'Тобі варто піти до лікаря з цим кашлем.',
            answers: ['should see', 'ought to see'],
            hint: 'Порада → should + V (без to).',
            explanation: 'Порада → should see (або ought to see — тут to потрібне).'
        },
        {
            id: 'w14',
            category: "couldn't have + V3",
            context: 'Дякуєш колезі, що допоміг встигнути до дедлайну.',
            sentence: 'Thank you so much! I ___ without your help.',
            verb: 'not / can / do it',
            translation: 'Дуже дякую! Без твоєї допомоги я б не впорався.',
            answers: ["couldn't have done it"],
            hint: 'Неможливо в минулому → couldn\'t have + V3. do – did – done.',
            explanation: 'Стала фраза подяки: I couldn\'t have done it without you.'
        },
        {
            id: 'w15',
            category: 'should (очікування)',
            context: 'Плануєш день: щотижнева зустріч зазвичай триває годину.',
            sentence: 'The meeting ___ about an hour — it usually does.',
            verb: 'should / take',
            translation: 'Зустріч має тривати близько години — зазвичай так і є.',
            answers: ['should take'],
            hint: 'Очікування «за планом» → should + V.',
            explanation: 'Прогноз на основі досвіду → should take.'
        },
        {
            id: 'w16',
            category: "needn't have + V3",
            context: 'Ти взяв таксі, а офіс виявився за п\'ять хвилин пішки.',
            sentence: 'I ___ taken a taxi — the office was only five minutes away.',
            verb: 'need / not',
            translation: 'Даремно я брав таксі — до офісу було лише п\'ять хвилин.',
            answers: ["needn't have"],
            hint: 'Зробив, але не треба було → needn\'t have + V3.',
            explanation: 'Таксі взяв, але потреби не було → needn\'t have taken.'
        }
    ];

    EP.registerTopic({
        id: 'modal-verbs',
        title: 'Modal Verbs',
        brand: { main: 'Modal', accent: 'Verbs' },
        subtitle: 'Впевненість, обов\'язок, порада і ввічливість',
        footerTip: 'Порада: спершу визнач, що ти хочеш передати — <b>впевненість</b>, <b>обов\'язок</b> чи <b>прохання</b>. Після модального — дієслово <b>без to</b>.',
        modules: ['overview', 'versus', 'trainer', 'write'],

        overview: {
            tabLabel: '🧭 Карта',
            intro: {
                label: '💡 Модальне дієслово — це твоє ставлення до дії',
                html: [
                    'Те саме речення звучить зовсім по-різному: <i>He <b>must</b> be at home</i> (я майже впевнений) ↔ <i>He <b>might</b> be at home</i> (може, так, а може, ні).',
                    'Про <b>минуле</b> — модальне + <b>have + V3</b>: <i>must have gone, should have told</i>.',
                    'Після модального — завжди дієслово <b>без to</b>.'
                ],
                visual: [CERTAINTY, OBLIGATION]
            },
            columns: [
                { id: 'now', label: 'Наскільки впевнений', hint: 'Припущення про зараз і майбутнє', tone: 'emerald' },
                { id: 'past', label: 'Припущення про минуле', hint: 'Модальне + have + V3', tone: 'violet' },
                { id: 'obligation', label: 'Обов\'язок і порада', hint: 'Треба, не можна, варто', tone: 'amber' },
                { id: 'ability', label: 'Вміння й ввічливість', hint: 'Можу, зумів, чи не могли б ви', tone: 'sky' }
            ],
            items: ITEMS
        },

        versus: {
            tabLabel: '⚔️ Битва',
            title: '⚔️ Битва модальних: де найчастіше помиляються',
            description: 'Обери пару і подивись, яке питання ставить собі носій мови.',
            pairs: VERSUS_PAIRS
        },

        trainer: {
            tabLabel: '🎯 Тренажер',
            filters: [
                { id: 'deduction', label: 'Впевненість і припущення', match: { type: 'deduction' } },
                { id: 'obligation', label: 'Обов\'язок і порада', match: { type: 'obligation' } },
                { id: 'ability', label: 'Вміння й прохання', match: { type: 'ability' } },
                { id: 'tricky', label: '🔥 Складні контрасти', match: { tricky: true } }
            ],
            questions: QUESTIONS_DB
        },

        write: {
            tabLabel: '✍️ Написати',
            intro: {
                label: '✍️ Тут ти не обираєш, а пишеш сам',
                html: [
                    'Впиши пропущене. Слова в дужках — підказка: їх треба поставити в правильну форму.',
                    'Скорочення (<i>can\'t</i> = <i>cannot</i>, <i>mustn\'t</i> = <i>must not</i>) приймаються.'
                ]
            },
            tasks: WRITE_TASKS
        }
    });
})();
