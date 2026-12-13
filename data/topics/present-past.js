/**
 * Topic: Present & Past Tenses (Simple vs Continuous in the present and the past).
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

    const v = text => `<span class="${HL}">${text}</span>`;
    const L = text => `<mark class="${MARK_LEFT}">${text}</mark>`;
    const R = text => `<mark class="${MARK_RIGHT}">${text}</mark>`;

    const CELL = 'p-2.5 rounded-xl text-xs';
    const gridHtml = `
        <div class="mt-3 grid grid-cols-2 gap-1.5" data-testid="tense-grid">
            <div class="${CELL} bg-emerald-100 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-100"><b>Present Simple</b><br>I work · she works · do you work?<br><i>звичка, факт</i></div>
            <div class="${CELL} bg-violet-100 text-violet-900 dark:bg-violet-900/50 dark:text-violet-100"><b>Present Continuous</b><br>I am working · she is working<br><i>зараз, тимчасово</i></div>
            <div class="${CELL} bg-sky-100 text-sky-900 dark:bg-sky-900/50 dark:text-sky-100"><b>Past Simple</b><br>I worked · I went · did you go?<br><i>завершено, коли саме</i></div>
            <div class="${CELL} bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-100"><b>Past Continuous</b><br>I was working · they were working<br><i>тривало в момент у минулому</i></div>
        </div>`;

    // Memory pictures (rendered by assets/js/core/visuals.js).
    const tl = (title, marks, caption) => ({ type: 'timeline', title, marks, caption });
    const tr = (title, fromLabel, from, toLabel, to, caption) => ({ type: 'transform', title, fromLabel, from, toLabel, to, caption });
    /** A word of a transform: same `k` in both sentences = the same word moving. */
    const T = (t, k, hl) => ({ t, k: k || t, hl: !!hl });
    const at = (scale, active, caption) => Object.assign({}, scale, { active }, caption ? { caption } : {});

    const OVERVIEW_TL = tl('Simple vs Continuous на одній лінії', [
        { kind: 'dots', from: 4, to: 96, tag: 'Present Simple', label: 'I work — регулярно, завжди', tone: 'emerald' },
        { kind: 'span', from: 44, to: 57, tag: 'Present Continuous', label: "I'm working — саме зараз", tone: 'violet' },
        { kind: 'point', at: 22, tag: 'Past Simple', label: 'I worked — один раз, завершено', tone: 'sky' },
        { kind: 'span', from: 8, to: 32, tag: 'Past Continuous', label: 'I was working — тривало тоді', tone: 'amber' }
    ], 'Крапки — повторюється. Смуга — триває. Точка — сталося й закінчилося.');
    const WORK_TL = tl('Постійно чи тимчасово?', [
        { kind: 'dots', from: 4, to: 96, tag: 'Present Simple', label: 'I work from home — так завжди', tone: 'emerald' },
        { kind: 'span', from: 40, to: 62, tag: 'Present Continuous', label: "I'm working from the office this week", tone: 'violet' }
    ]);
    const PAST_TL = tl('Точка чи смуга в минулому?', [
        { kind: 'point', at: 24, tag: 'Past Simple', label: 'I fixed the bug — сталося, завершено', tone: 'sky' },
        { kind: 'span', from: 8, to: 36, tag: 'Past Continuous', label: 'I was fixing the bug — тривало', tone: 'amber' }
    ]);
    const INTERRUPT_TL = tl('Фон і подія, що перервала', [
        { kind: 'span', from: 8, to: 40, tag: 'Past Continuous', label: 'while I was cooking — фон', tone: 'amber' },
        { kind: 'point', at: 28, tag: 'Past Simple', label: 'when the phone rang — подія', tone: 'rose' }
    ], 'Довге (смуга) — Past Continuous, коротке (точка) — Past Simple.');

    // -------------------------------------------------------------
    // 1. OVERVIEW: one column per tense, one card per use
    // -------------------------------------------------------------
    const ITEMS = [
        // ---------- Present Simple ----------
        {
            id: 'ps_habits', column: 'ps',
            visual: tl('Звичка', [{ kind: 'dots', from: 4, to: 96, label: 'I go to the gym every Monday', tone: 'emerald' }], 'Крапки — повторюється знову й знову.'),
            name: 'Звички й розпорядок', short: 'Present Simple',
            flow: [{ label: 'Як часто', value: 'usually, every day' }, { label: 'Форма', value: 'V / V+s' }],
            formula: [
                { label: 'Ствердження', value: 'I / you / we / they work · he / she / it works' },
                { label: 'Питання / заперечення', value: 'Do you work? · She doesn\'t work.' }
            ],
            essence: 'Те, що відбувається регулярно: звички, розклад дня, робочі процеси.',
            nuance: 'Не забувай -s для he / she / it: she works, he goes, it runs. У питаннях і запереченнях -s переходить у does: Does she work?',
            markers: ['usually', 'often', 'every day', 'always', 'never', 'on Mondays'],
            scenarioTag: 'Розпорядок',
            exampleEn: `I ${v('check')} my emails first thing every morning.`,
            exampleUa: 'Щоранку я насамперед перевіряю пошту.',
            exampleWhy: 'Регулярна звичка → Present Simple.'
        },
        {
            id: 'ps_facts', column: 'ps',
            visual: tl('Факт', [{ kind: 'span', from: 0, to: 100, label: 'Water boils at 100 °C — завжди', tone: 'emerald' }]),
            name: 'Факти й постійні стани', short: 'Present Simple',
            flow: [{ label: 'Що', value: 'правда завжди' }, { label: 'Де', value: 'робота, місто, факти' }],
            formula: [
                { label: 'Форма', value: 'S + V(s)' },
                { label: 'Приклади', value: 'Water boils at 100°C. · I work in QA.' }
            ],
            essence: 'Те, що правда загалом або надовго: факти, професія, де живеш.',
            nuance: '«I work as a QA engineer» — постійно. «I\'m working on a new project» — зараз, тимчасово.',
            markers: ['in general', 'always true', 'I work as…', 'I live in…'],
            scenarioTag: 'Знайомство',
            exampleEn: `I ${v('work')} as a QA engineer at a fintech company.`,
            exampleUa: 'Я працюю QA-інженером у фінтех-компанії.',
            exampleWhy: 'Постійна ситуація → Present Simple.'
        },
        {
            id: 'ps_states', column: 'ps',
            visual: tl('Стан, а не процес', [{ kind: 'span', from: 0, to: 100, label: 'I know / I like / I need — без -ing', tone: 'emerald' }], 'Стан не має «процесу», тому не буває I am knowing.'),
            name: 'Дієслова стану', short: 'know, want, need, like…',
            flow: [{ label: 'Що', value: 'думки, почуття, володіння' }, { label: 'Не', value: 'I\'m knowing ✗' }],
            formula: [
                { label: 'Дієслова', value: 'know, understand, believe, want, need, like, love, hate, own, seem, mean' },
                { label: 'Навіть зараз', value: 'I understand you now. (не am understanding)' }
            ],
            essence: 'Дієслова, що описують стан, а не дію, майже не бувають у Continuous.',
            nuance: 'Think: «I think it\'s a bug» (думка) vs «I\'m thinking about it» (процес обдумування). Have: «I have a laptop» vs «I\'m having lunch».',
            markers: ['know', 'need', 'want', 'understand', 'mean', 'believe'],
            scenarioTag: 'Мітинг',
            exampleEn: `I ${v('understand')} what you mean, but I disagree.`,
            exampleUa: 'Я розумію, що ти маєш на увазі, але не погоджуюся.',
            exampleWhy: 'Understand — дієслово стану → Present Simple навіть «зараз».'
        },
        {
            id: 'ps_schedule', column: 'ps',
            visual: tl('Розклад', [{ kind: 'point', at: 76, label: 'The train leaves at 7:40', tone: 'sky' }], 'Подія в майбутньому, але за офіційним розкладом.'),
            name: 'Розклад у майбутньому', short: 'Present Simple',
            flow: [{ label: 'Що', value: 'транспорт, розклад, події' }, { label: 'Коли', value: 'майбутнє за розкладом' }],
            formula: [
                { label: 'Форма', value: 'The train leaves at 6.' },
                { label: 'Схоже', value: 'The meeting starts at 10 tomorrow.' }
            ],
            essence: 'Майбутні події за офіційним розкладом: потяги, рейси, мітинги в календарі.',
            nuance: 'Розклад не залежить від тебе → Present Simple. Твої особисті плани → Present Continuous («I\'m meeting Anna»).',
            markers: ['leaves', 'starts', 'opens', 'arrives', 'at 10 tomorrow'],
            scenarioTag: 'Відрядження',
            exampleEn: `Our flight ${v('leaves')} at 6:15 tomorrow morning.`,
            exampleUa: 'Наш рейс вилітає завтра о 6:15.',
            exampleWhy: 'Розклад рейсу → Present Simple.'
        },
        // ---------- Present Continuous ----------
        {
            id: 'pc_now', column: 'pc',
            visual: tl('Прямо зараз', [{ kind: 'span', from: 44, to: 57, label: "I'm testing the release", tone: 'violet' }]),
            name: 'Прямо зараз', short: 'Present Continuous',
            flow: [{ label: 'Коли', value: 'у момент мовлення' }, { label: 'Форма', value: 'am / is / are + V-ing' }],
            formula: [
                { label: 'Ствердження', value: 'I am working · she is working · they are working' },
                { label: 'Питання', value: 'What are you doing?' }
            ],
            essence: 'Дія відбувається просто зараз, у цей момент.',
            nuance: 'Без am / is / are — помилка: «I working» ✗. У розмові скорочуємо: I\'m, she\'s, we\'re.',
            markers: ['now', 'right now', 'at the moment', 'Look!', 'Listen!'],
            scenarioTag: 'Дзвінок',
            exampleEn: `Sorry, I can't talk — I ${v('\'m running')} the regression right now.`,
            exampleUa: 'Вибач, не можу говорити — я зараз ганяю регресію.',
            exampleWhy: 'Дія триває в момент розмови → Present Continuous.'
        },
        {
            id: 'pc_temporary', column: 'pc',
            visual: tl('Тимчасово', [{ kind: 'span', from: 30, to: 70, label: "I'm living with friends this month", tone: 'violet' }], 'Є початок і кінець навколо «зараз».'),
            name: 'Тимчасово, в цей період', short: 'Present Continuous',
            flow: [{ label: 'Коли', value: 'these days, this week' }, { label: 'Що', value: 'не назавжди' }],
            formula: [
                { label: 'Форма', value: 'S + am / is / are + V-ing' },
                { label: 'Маркери', value: 'this week · these days · currently' }
            ],
            essence: 'Тимчасова ситуація, навіть якщо саме зараз ти цього не робиш.',
            nuance: '«I\'m reading a great book» — не обов\'язково в цю секунду, а в цей період. «Currently» — улюблене слово для резюме й статусів.',
            markers: ['this week', 'these days', 'currently', 'at the moment'],
            scenarioTag: 'Ремонт в офісі',
            exampleEn: `This week I ${v('\'m working')} from home.`,
            exampleUa: 'Цього тижня я працюю з дому.',
            exampleWhy: 'Тимчасова ситуація → Present Continuous.'
        },
        {
            id: 'pc_future', column: 'pc',
            visual: tl('Домовлено', [{ kind: 'arrow', from: 50, to: 76, label: "I'm meeting Anna tomorrow", tone: 'violet' }]),
            name: 'Домовленості на майбутнє', short: 'Present Continuous',
            flow: [{ label: 'Що', value: 'вже домовився / забронював' }, { label: 'Коли', value: 'tonight, tomorrow' }],
            formula: [
                { label: 'Форма', value: 'I\'m meeting Anna tomorrow.' },
                { label: 'Обов\'язково', value: 'маркер майбутнього часу' }
            ],
            essence: 'Особисті плани, про які вже домовилися: зустрічі, поїздки, бронювання.',
            nuance: 'Звучить природніше за will: «I\'m flying to Warsaw on Friday». Без маркера часу сприйметься як «зараз».',
            markers: ['tonight', 'tomorrow', 'next week', 'on Friday'],
            scenarioTag: 'Вечір',
            exampleEn: `I ${v('\'m having')} dinner with Anna tonight — we booked a table.`,
            exampleUa: 'Сьогодні ввечері я вечеряю з Анною — ми забронювали столик.',
            exampleWhy: 'Домовленість на майбутнє → Present Continuous.'
        },
        {
            id: 'pc_change', column: 'pc',
            visual: tl('Зміна', [{ kind: 'arrow', from: 20, to: 80, label: 'Prices are rising', tone: 'violet' }]),
            name: 'Зміни й тенденції', short: 'Present Continuous',
            flow: [{ label: 'Що', value: 'щось поступово змінюється' }, { label: 'Дієслова', value: 'get, grow, change, rise' }],
            formula: [
                { label: 'Форма', value: 'S + is / are + getting / growing / changing…' },
                { label: 'Приклад', value: 'My English is getting better.' }
            ],
            essence: 'Процес змін, що триває: щось росте, покращується, дорожчає.',
            nuance: '«Prices are rising», «AI is changing testing» — ідеально для розмов про тренди й власний прогрес.',
            markers: ['getting better', 'is growing', 'are rising', 'more and more'],
            scenarioTag: 'Прогрес',
            exampleEn: `My English ${v('is getting')} better every week.`,
            exampleUa: 'Моя англійська з кожним тижнем стає кращою.',
            exampleWhy: 'Поступова зміна → Present Continuous.'
        },
        // ---------- Past Simple ----------
        {
            id: 'pas_finished', column: 'pas',
            visual: tl('Завершено', [{ kind: 'point', at: 24, label: 'I fixed it yesterday', tone: 'sky' }]),
            name: 'Завершена дія, відомо коли', short: 'Past Simple',
            flow: [{ label: 'Коли', value: 'yesterday, ago, in 2023' }, { label: 'Форма', value: 'V-ed / V2' }],
            formula: [
                { label: 'Ствердження', value: 'I worked · I found · we went' },
                { label: 'Неправильні', value: 'go → went · find → found · take → took' }
            ],
            essence: 'Дія завершилася в минулому, і є (або мається на увазі) конкретний час.',
            nuance: 'Yesterday, last week, ago, in 2023 → тільки Past Simple. «I have found the bug yesterday» ✗.',
            markers: ['yesterday', 'last week', 'ago', 'in 2023', 'when I was…'],
            scenarioTag: 'Стендап',
            exampleEn: `Yesterday I ${v('found')} three critical bugs.`,
            exampleUa: 'Учора я знайшов три критичні баги.',
            exampleWhy: 'Завершено + yesterday → Past Simple.'
        },
        {
            id: 'pas_sequence', column: 'pas',
            visual: tl('Ланцюжок подій', [{ kind: 'point', at: 10, label: '1. came home', tone: 'sky' }, { kind: 'point', at: 22, label: '2. had dinner', tone: 'sky' }, { kind: 'point', at: 34, label: '3. went to bed', tone: 'sky' }]),
            name: 'Послідовність подій', short: 'Past Simple',
            flow: [{ label: 'Порядок', value: 'спочатку → потім → потім' }, { label: 'Зв\'язки', value: 'then, after that' }],
            formula: [
                { label: 'Форма', value: 'I came home, had dinner and went to bed.' },
                { label: 'Зв\'язки', value: 'first · then · after that · finally' }
            ],
            essence: 'Розповідь: одна дія за одною.',
            nuance: 'Так розповідають історії й описують кроки відтворення бага: «I logged in, opened the cart and clicked Pay».',
            markers: ['then', 'after that', 'first', 'finally'],
            scenarioTag: 'Баг-репорт',
            exampleEn: `I ${v('logged')} in, ${v('opened')} the cart and ${v('clicked')} “Pay”.`,
            exampleUa: 'Я залогінився, відкрив кошик і натиснув «Оплатити».',
            exampleWhy: 'Послідовні завершені дії → Past Simple.'
        },
        {
            id: 'pas_questions', column: 'pas',
            name: 'Питання й заперечення', short: 'did + V',
            flow: [{ label: 'Питання', value: 'Did you + V?' }, { label: 'Заперечення', value: 'didn\'t + V' }],
            formula: [
                { label: 'Питання', value: 'Did you get my email? · Where did you go?' },
                { label: 'Заперечення', value: 'I didn\'t go. (не didn\'t went)' }
            ],
            essence: 'Did бере на себе минулий час — дієслово повертається в базову форму.',
            nuance: '«Did you went?», «I didn\'t saw» — класичні помилки. Минулий час показуємо один раз: або did, або V2.',
            markers: ['did', "didn't", 'Did you…?', 'Where did…?'],
            scenarioTag: 'Листування',
            exampleEn: `${v('Did')} you ${v('get')} the email I sent this morning?`,
            exampleUa: 'Ти отримав лист, який я надіслав зранку?',
            exampleWhy: 'Did + базова форма (get, не got).'
        },
        {
            id: 'pas_habits', column: 'pas',
            visual: tl('Минула звичка', [{ kind: 'dots', from: 4, to: 40, label: 'I played football every weekend', tone: 'sky' }], 'Звичка, якої вже немає. Те саме: used to play.'),
            name: 'Минулі звички', short: 'Past Simple / used to',
            flow: [{ label: 'Що', value: 'раніше було, тепер ні' }, { label: 'Форма', value: 'V2 або used to + V' }],
            formula: [
                { label: 'Past Simple', value: 'When I was a student, I worked in a café.' },
                { label: 'used to', value: 'I used to work in a café.' }
            ],
            essence: 'Те, що регулярно відбувалося в минулому, а тепер — ні.',
            nuance: 'Used to підкреслює «колись так було, тепер ні». Не плутай з be used to (бути звиклим).',
            markers: ['when I was…', 'used to', 'as a child', 'in the past'],
            scenarioTag: 'Співбесіда',
            exampleEn: `Before QA, I ${v('worked')} in customer support.`,
            exampleUa: 'До QA я працював у підтримці клієнтів.',
            exampleWhy: 'Колишня ситуація → Past Simple.'
        },
        // ---------- Past Continuous ----------
        {
            id: 'pac_moment', column: 'pac',
            visual: tl('Процес у момент минулого', [{ kind: 'span', from: 10, to: 38, tag: 'Past Continuous', label: 'I was having dinner', tone: 'amber' }, { kind: 'point', at: 24, label: 'at 8 pm', tone: 'rose' }]),
            name: 'Тривало в момент у минулому', short: 'Past Continuous',
            flow: [{ label: 'Коли', value: 'at 8 pm yesterday' }, { label: 'Форма', value: 'was / were + V-ing' }],
            formula: [
                { label: 'Ствердження', value: 'I / he / she was working · we / you / they were working' },
                { label: 'Питання', value: 'What were you doing at 8?' }
            ],
            essence: 'Дія була в процесі в конкретний момент минулого.',
            nuance: '«At 8 pm I had dinner» — почав о 8. «At 8 pm I was having dinner» — о 8 вже вечеряв.',
            markers: ['at 8 pm yesterday', 'at that moment', 'all evening'],
            scenarioTag: 'Пропущений дзвінок',
            exampleEn: `At 9 pm I ${v('was running')} the regression, so I didn't answer.`,
            exampleUa: 'О дев\'ятій вечора я якраз ганяв регресію, тому не відповів.',
            exampleWhy: 'Процес у конкретний момент → Past Continuous.'
        },
        {
            id: 'pac_interrupt', column: 'pac',
            visual: INTERRUPT_TL,
            name: 'Фон + перервала подія', short: 'was doing … when … did',
            flow: [{ label: 'Фон', value: 'Past Continuous' }, { label: 'Подія', value: 'Past Simple' }],
            formula: [
                { label: 'Форма', value: 'I was taking a shower when the phone rang.' },
                { label: 'Схема', value: 'довга дія (was doing) + коротка (did)' }
            ],
            essence: 'Довга дія тривала, і її перервала коротка подія.',
            nuance: 'Найкорисніша комбінація для історій та інцидентів: «We were deploying when the server crashed».',
            markers: ['when', 'suddenly', 'was doing … when …'],
            scenarioTag: 'Інцидент',
            exampleEn: `We ${v('were deploying')} when the database ${v('crashed')}.`,
            exampleUa: 'Ми якраз деплоїли, коли впала база даних.',
            exampleWhy: 'Фон (were deploying) + подія (crashed).'
        },
        {
            id: 'pac_parallel', column: 'pac',
            visual: tl('Дві дії одночасно', [{ kind: 'span', from: 8, to: 38, tag: 'Past Continuous', label: 'I was coding…', tone: 'amber' }, { kind: 'span', from: 8, to: 38, tag: 'Past Continuous', label: '…while she was testing', tone: 'violet' }]),
            name: 'Дві паралельні дії', short: 'while + Past Continuous',
            flow: [{ label: 'Зв\'язка', value: 'while' }, { label: 'Обидві', value: 'тривали одночасно' }],
            formula: [
                { label: 'Форма', value: 'While I was testing, she was writing docs.' },
                { label: 'while vs when', value: 'while + процес · when + коротка подія' }
            ],
            essence: 'Дві дії тривали одночасно в минулому.',
            nuance: 'While зазвичай іде з Continuous (процес), when — з Simple (подія): «while I was cooking» / «when the doorbell rang».',
            markers: ['while', 'meanwhile', 'at the same time'],
            scenarioTag: 'Спринт',
            exampleEn: `While I ${v('was testing')} the login, my colleague ${v('was fixing')} the API.`,
            exampleUa: 'Поки я тестував логін, колега лагодив API.',
            exampleWhy: 'Дві одночасні тривалі дії → Past Continuous.'
        },
        {
            id: 'pac_polite', column: 'pac',
            name: 'Ввічливе прохання', short: 'I was wondering if…',
            flow: [{ label: 'Що', value: 'м\'яке прохання' }, { label: 'Стиль', value: 'дуже ввічливо' }],
            formula: [
                { label: 'Фраза', value: 'I was wondering if you could…' },
                { label: 'Порівняй', value: 'Can you…? → I was wondering if you could…' }
            ],
            essence: 'Минулий Continuous робить прохання м\'якшим і ввічливішим.',
            nuance: 'Хоча час минулий, прохання — про зараз. Чудово для листів керівнику чи клієнту.',
            markers: ['I was wondering if', 'I was hoping', 'I was thinking'],
            scenarioTag: 'Лист менеджеру',
            exampleEn: `I ${v('was wondering')} if you could review my test plan.`,
            exampleUa: 'Хотів спитати, чи не могли б ви переглянути мій тест-план.',
            exampleWhy: 'Ввічливе прохання → I was wondering if…'
        }
    ];

    // -------------------------------------------------------------
    // 2. VERSUS
    // -------------------------------------------------------------
    const VERSUS_PAIRS = [
        {
            id: 'work_vs_working',
            visual: WORK_TL,
            title: 'I work vs I\'m working',
            subtitle: 'Звичка чи прямо зараз?',
            leftName: 'Present Simple', leftTag: 'Регулярно / постійно',
            leftRule: 'Звички, розклад, факти, постійна робота.',
            leftExample: `I ${L('test')} mobile apps. (це моя робота)`,
            leftUa: 'Я тестую мобільні застосунки.',
            rightName: 'Present Continuous', rightTag: 'Зараз / тимчасово',
            rightRule: 'Дія в процесі зараз або в цей період.',
            rightExample: `I ${R('\'m testing')} the new checkout. (саме зараз)`,
            rightUa: 'Я зараз тестую новий чекаут.',
            lifehack: 'Можна додати «usually / every day»? → Simple. Можна додати «right now / this week»? → Continuous.'
        },
        {
            id: 'state_verbs',
            title: 'I think vs I\'m thinking',
            subtitle: 'Дієслова стану',
            leftName: 'Стан (Simple)', leftTag: 'Думка, почуття, знання',
            leftRule: 'Know, want, need, understand, think (= вважаю) — без -ing.',
            leftExample: `I ${L('think')} it's a backend bug.`,
            leftUa: 'Я вважаю, що це баг бекенду.',
            rightName: 'Дія (Continuous)', rightTag: 'Процес',
            rightRule: 'Якщо дієслово означає процес — можна -ing.',
            rightExample: `I ${R('\'m thinking')} about changing jobs.`,
            rightUa: 'Я обмірковую зміну роботи.',
            lifehack: '«I\'m knowing», «I\'m needing», «I\'m understanding» — помилки. Have: I have a car (стан) / I\'m having lunch (дія).'
        },
        {
            id: 'schedule_vs_plan',
            visual: tl('Розклад чи домовленість', [{ kind: 'point', at: 76, tag: 'Present Simple', label: 'The train leaves at 7:40 — розклад', tone: 'sky' }, { kind: 'arrow', from: 50, to: 76, tag: 'Present Continuous', label: "I'm leaving at 7:40 — мій план", tone: 'violet' }]),
            title: 'It leaves vs I\'m leaving',
            subtitle: 'Майбутнє без will',
            leftName: 'Present Simple', leftTag: 'Розклад',
            leftRule: 'Офіційний розклад, на який ти не впливаєш.',
            leftExample: `The train ${L('leaves')} at 7:40.`,
            leftUa: 'Потяг відправляється о 7:40.',
            rightName: 'Present Continuous', rightTag: 'Особиста домовленість',
            rightRule: 'Твої плани, про які вже домовився.',
            rightExample: `I ${R('\'m meeting')} the client on Monday.`,
            rightUa: 'У понеділок я зустрічаюся з клієнтом.',
            lifehack: 'Розклад (потяг, мітинг у календарі, кіно) → Simple. Мої плани з людьми → Continuous.'
        },
        {
            id: 'did_vs_was_doing',
            visual: PAST_TL,
            title: 'I called vs I was calling',
            subtitle: 'Подія чи процес у минулому?',
            leftName: 'Past Simple', leftTag: 'Завершена подія',
            leftRule: 'Дія сталася й завершилася. Важливий результат.',
            leftExample: `I ${L('called')} the client at 3.`,
            leftUa: 'Я подзвонив клієнту о третій.',
            rightName: 'Past Continuous', rightTag: 'Процес у моменті',
            rightRule: 'Дія тривала в той момент — фон для іншої події.',
            rightExample: `I ${R('was calling')} the client when you came in.`,
            rightUa: 'Я якраз говорив з клієнтом, коли ти зайшов.',
            lifehack: 'Уяви фото: людина в процесі → was doing. Уяви список зробленого → did.'
        },
        {
            id: 'when_vs_while',
            visual: INTERRUPT_TL,
            title: 'when vs while',
            subtitle: 'Яка частина — фон?',
            leftName: 'when', leftTag: '+ коротка подія (Simple)',
            leftRule: 'Вводить подію, яка перервала процес.',
            leftExample: `I was cooking ${L('when the lights went out')}.`,
            leftUa: 'Я готував, коли згасло світло.',
            rightName: 'while', rightTag: '+ процес (Continuous)',
            rightRule: 'Вводить тривалу дію — фон.',
            rightExample: `${R('While I was cooking')}, the lights went out.`,
            rightUa: 'Поки я готував, згасло світло.',
            lifehack: 'Обидва речення про одне й те саме. Після while — was / were + -ing, після when — зазвичай V2.'
        },
        {
            id: 'live_vs_living',
            visual: tl('Постійно чи тимчасово?', [{ kind: 'span', from: 0, to: 100, tag: 'Present Simple', label: 'I live in Kyiv — мій дім', tone: 'emerald' }, { kind: 'span', from: 40, to: 62, tag: 'Present Continuous', label: "I'm living in Lviv for now", tone: 'violet' }]),
            title: 'I live vs I\'m living',
            subtitle: 'Постійно чи тимчасово?',
            leftName: 'Present Simple', leftTag: 'Постійно',
            leftRule: 'Твоє постійне місце, робота, ситуація.',
            leftExample: `I ${L('live')} in Kyiv.`,
            leftUa: 'Я живу в Києві.',
            rightName: 'Present Continuous', rightTag: 'Тимчасово',
            rightRule: 'Ситуація на певний період, потім зміниться.',
            rightExample: `I ${R('\'m living')} with friends until my flat is ready.`,
            rightUa: 'Поки квартира не готова, я живу в друзів.',
            lifehack: 'Є «until / for now / this month»? → Continuous. Розповідаєш про себе загалом → Simple.'
        }
    ];

    // -------------------------------------------------------------
    // 3. TRAINER QUESTIONS (24 REAL-LIFE SITUATIONS)
    // -------------------------------------------------------------
    const QUESTIONS_DB = [
        {
            id: 1, type: 'present', tricky: false, category: 'Present Continuous: зараз',
            context: 'Дивишся у вікно офісу перед виходом.',
            sentence: 'Look! It ___ outside — take an umbrella.',
            translation: 'Дивись! Надворі дощ — візьми парасольку.',
            options: ['is raining', 'rains', 'rained', 'was raining'], correct: 0, tenseName: 'Present Continuous',
            explanation: '«Look!» — дія відбувається прямо зараз → is raining.', visualHint: 'Look! → зараз'
        },
        {
            id: 2, type: 'present', tricky: false, category: 'Present Simple: звичка',
            context: 'Розповідаєш колезі, як добираєшся на роботу.',
            sentence: 'I usually ___ to work by bus.',
            translation: 'Зазвичай я їжджу на роботу автобусом.',
            options: ['go', 'am going', 'went', 'was going'], correct: 0, tenseName: 'Present Simple',
            explanation: 'Usually — регулярна звичка → Present Simple.', visualHint: 'usually → Simple'
        },
        {
            id: 3, type: 'present', tricky: false, category: 'Present Simple: факт',
            context: 'Дитина питає, чому кипить чайник.',
            sentence: 'Water ___ at 100 degrees Celsius.',
            translation: 'Вода кипить при 100 градусах за Цельсієм.',
            options: ['boils', 'is boiling', 'boiled', 'boil'], correct: 0, tenseName: 'Present Simple',
            explanation: 'Загальний факт → Present Simple, і -s для it.', visualHint: 'факт → Simple'
        },
        {
            id: 4, type: 'present', tricky: true, category: 'Дієслова стану',
            context: 'На мітингу колега пояснює складну архітектуру.',
            sentence: 'OK, I ___ what you mean now.',
            translation: 'Гаразд, тепер я розумію, що ти маєш на увазі.',
            options: ['understand', 'am understanding', 'was understanding', 'understanding'], correct: 0, tenseName: 'Present Simple',
            explanation: 'Understand — дієслово стану, без -ing, навіть коли «зараз».', visualHint: 'стан → без -ing'
        },
        {
            id: 5, type: 'present', tricky: true, category: 'Present Continuous: тимчасово',
            context: 'В офісі ремонт, тому всі тимчасово вдома.',
            sentence: 'This week I ___ from home.',
            translation: 'Цього тижня я працюю з дому.',
            options: ['am working', 'work', 'worked', 'was working'], correct: 0, tenseName: 'Present Continuous',
            explanation: 'This week — тимчасова ситуація → Present Continuous.', visualHint: 'this week → тимчасово'
        },
        {
            id: 6, type: 'present', tricky: true, category: 'Present Simple: розклад',
            context: 'Перевіряєш квиток перед відрядженням.',
            sentence: 'Our flight ___ at 6:15 tomorrow morning.',
            translation: 'Наш рейс вилітає завтра о 6:15.',
            options: ['leaves', 'left', 'was leaving', 'leave'], correct: 0, tenseName: 'Present Simple',
            explanation: 'Розклад у майбутньому → Present Simple, хоча мова про завтра.', visualHint: 'розклад → Simple'
        },
        {
            id: 7, type: 'present', tricky: true, category: 'Present Continuous: плани',
            context: 'Колега кличе на вечірній мітап, а в тебе вже інші плани.',
            sentence: 'Sorry, I ___ dinner with Anna tonight — we booked a table.',
            translation: 'Вибач, сьогодні ввечері я вечеряю з Анною — ми забронювали столик.',
            options: ['am having', 'have', 'had', 'was having'], correct: 0, tenseName: 'Present Continuous',
            explanation: 'Домовленість на майбутнє → Present Continuous. Have тут — дія (вечеряти), тому -ing можна.', visualHint: 'tonight + домовились → Continuous'
        },
        {
            id: 8, type: 'present', tricky: false, category: 'Present Continuous: зараз',
            context: 'Друг дзвонить у розпал робочого дня.',
            sentence: 'Sorry, I can\'t talk right now — I ___ a test.',
            translation: 'Вибач, не можу говорити — я зараз запускаю тест.',
            options: ['am running', 'run', 'ran', 'was running'], correct: 0, tenseName: 'Present Continuous',
            explanation: 'Right now → Present Continuous.', visualHint: 'right now → am/is/are + -ing'
        },
        {
            id: 9, type: 'present', tricky: false, category: 'Present Simple: заперечення',
            context: 'Пропонуєш колезі каву.',
            sentence: 'She ___ coffee — she only drinks tea.',
            translation: 'Вона не п\'є каву — вона п\'є тільки чай.',
            options: ['doesn\'t drink', 'don\'t drink', 'didn\'t drink', 'doesn\'t drinks'], correct: 0, tenseName: 'Present Simple',
            explanation: 'Загальний факт про звичку, she → doesn\'t + базова форма (drink, не drinks).', visualHint: 'she → doesn\'t + V'
        },
        {
            id: 10, type: 'present', tricky: false, category: 'Present Continuous: зміни',
            context: 'Хвалишся вчителю своїм прогресом.',
            sentence: 'My English ___ better every week.',
            translation: 'Моя англійська стає кращою з кожним тижнем.',
            options: ['is getting', 'gets', 'got', 'was getting'], correct: 0, tenseName: 'Present Continuous',
            explanation: 'Поступова зміна, що триває → Present Continuous.', visualHint: '📈 → is getting'
        },
        {
            id: 11, type: 'past', tricky: true, category: 'Past Simple + yesterday',
            context: 'Розповідаєш на стендапі про вчорашній день.',
            sentence: 'I ___ a critical bug in the payment flow yesterday.',
            translation: 'Учора я знайшов критичний баг в оплаті.',
            options: ['found', 'have found', 'was finding', 'find'], correct: 0, tenseName: 'Past Simple',
            explanation: 'Yesterday → тільки Past Simple. Present Perfect з yesterday не вживається.', visualHint: 'yesterday → V2'
        },
        {
            id: 12, type: 'past', tricky: true, category: 'Past Continuous: момент',
            context: 'Пояснюєш, чому не взяв слухавку ввечері.',
            sentence: 'At 9 pm yesterday I ___ the regression, so I didn\'t answer.',
            translation: 'Учора о 21:00 я якраз ганяв регресію, тому не відповів.',
            options: ['was running', 'ran', 'run', 'am running'], correct: 0, tenseName: 'Past Continuous',
            explanation: 'Дія тривала в конкретний момент минулого → was running.', visualHint: 'at 9 pm → was + -ing'
        },
        {
            id: 13, type: 'past', tricky: false, category: 'Фон + подія',
            context: 'Розповідаєш, чому пропустив дзвінок.',
            sentence: 'I ___ a shower when the phone rang.',
            translation: 'Я був у душі, коли задзвонив телефон.',
            options: ['was taking', 'took', 'take', 'am taking'], correct: 0, tenseName: 'Past Continuous',
            explanation: 'Довга дія (was taking) перервана короткою (rang).', visualHint: 'was doing … when … did'
        },
        {
            id: 14, type: 'past', tricky: false, category: 'Послідовність',
            context: 'Розповідаєш, як минув вечір після релізу.',
            sentence: 'When I came home, I ___ dinner and went straight to bed.',
            translation: 'Коли я прийшов додому, я повечеряв і одразу ліг спати.',
            options: ['had', 'was having', 'have', 'am having'], correct: 0, tenseName: 'Past Simple',
            explanation: 'Послідовність завершених дій: came → had → went.', visualHint: '1 → 2 → 3 → Simple'
        },
        {
            id: 15, type: 'past', tricky: false, category: 'while',
            context: 'Скаржишся, що втратив пів звіту.',
            sentence: 'While I ___ the report, my laptop crashed.',
            translation: 'Поки я писав звіт, мій ноутбук «впав».',
            options: ['was writing', 'wrote', 'write', 'am writing'], correct: 0, tenseName: 'Past Continuous',
            explanation: 'While + процес → Past Continuous.', visualHint: 'while + was -ing'
        },
        {
            id: 16, type: 'past', tricky: true, category: 'Паралельні дії',
            context: 'Описуєш вчорашню роботу команди.',
            sentence: 'While I was testing the login, my colleague ___ the API.',
            translation: 'Поки я тестував логін, колега лагодив API.',
            options: ['was fixing', 'is fixing', 'fixes', 'has fixed'], correct: 0, tenseName: 'Past Continuous',
            explanation: 'Дві дії тривали одночасно в минулому → обидві Past Continuous.', visualHint: '═══ + ═══'
        },
        {
            id: 17, type: 'past', tricky: false, category: 'Past Simple',
            context: 'Згадуєш минулу відпустку.',
            sentence: 'We ___ to Lviv last summer.',
            translation: 'Минулого літа ми їздили до Львова.',
            options: ['went', 'go', 'were going', 'have gone'], correct: 0, tenseName: 'Past Simple',
            explanation: 'Last summer → Past Simple. Go — неправильне: went.', visualHint: 'last summer → V2'
        },
        {
            id: 18, type: 'grammar', tricky: false, category: 'Питання в Past Simple',
            context: 'Перепитуєш колегу про лист.',
            sentence: '___ the email I sent this morning?',
            translation: 'Ти отримав лист, який я надіслав зранку?',
            options: ['Did you get', 'Did you got', 'Were you get', 'Do you got'], correct: 0, tenseName: 'Past Simple',
            explanation: 'Питання: Did + підмет + базова форма (get).', visualHint: 'Did + V'
        },
        {
            id: 19, type: 'grammar', tricky: true, category: 'Заперечення в Past Simple',
            context: 'Пишеш у чат, чому тебе не було на мітингу.',
            sentence: 'I ___ the meeting because I was sick.',
            translation: 'Я не був на мітингу, бо захворів.',
            options: ['didn\'t attend', 'didn\'t attended', 'wasn\'t attend', 'don\'t attended'], correct: 0, tenseName: 'Past Simple',
            explanation: 'Didn\'t + базова форма: didn\'t attend. Минулий час показуємо лише один раз.', visualHint: 'didn\'t + V'
        },
        {
            id: 20, type: 'past', tricky: true, category: 'Ввічливе прохання',
            context: 'Пишеш керівнику з проханням.',
            sentence: 'I ___ if you could review my test plan.',
            translation: 'Хотів спитати, чи не могли б ви переглянути мій тест-план.',
            options: ['was wondering', 'were wondering', 'was wonder', 'wondering'], correct: 0, tenseName: 'Past Continuous',
            explanation: 'Ввічлива формула: I was wondering if you could…', visualHint: 'I was wondering if…'
        },
        {
            id: 21, type: 'grammar', tricky: false, category: '-s для he / she / it',
            context: 'Розповідаєш про сестру.',
            sentence: 'My sister ___ in a bank.',
            translation: 'Моя сестра працює в банку.',
            options: ['works', 'work', 'is work', 'working'], correct: 0, tenseName: 'Present Simple',
            explanation: 'She → works (з -s). «Is work» — суміш двох часів.', visualHint: 'he / she / it + V-s'
        },
        {
            id: 22, type: 'grammar', tricky: true, category: 'was / were',
            context: 'Учора в офісі зникло світло, питаєш колег.',
            sentence: 'What ___ you doing when the lights went out?',
            translation: 'Що ви робили, коли згасло світло?',
            options: ['were', 'did', 'was', 'are'], correct: 0, tenseName: 'Past Continuous',
            explanation: 'Doing → Continuous; you → were.', visualHint: 'you / we / they → were'
        },
        {
            id: 23, type: 'grammar', tricky: false, category: 'Заперечення в Past Simple',
            context: 'Помічаєш, що одного колеги не було на стендапі.',
            sentence: 'Max ___ to the standup yesterday.',
            translation: 'Макс не прийшов на стендап учора.',
            options: ['didn\'t come', 'didn\'t came', 'not came', 'wasn\'t come'], correct: 0, tenseName: 'Past Simple',
            explanation: 'Didn\'t + базова форма: didn\'t come.', visualHint: 'didn\'t + V'
        },
        {
            id: 24, type: 'grammar', tricky: false, category: 'Питання в Present Simple',
            context: 'Знайомишся з новою людиною на мітапі.',
            sentence: 'Where ___ you work?',
            translation: 'Де ти працюєш?',
            options: ['do', 'are', 'does', 'did'], correct: 0, tenseName: 'Present Simple',
            explanation: 'Питання в Present Simple з you → do. Are працює тільки з -ing: Where are you working?', visualHint: 'Where do you + V?'
        }
    ];

    // -------------------------------------------------------------
    // 4. WRITE IT YOURSELF: put the verb in the right tense
    // -------------------------------------------------------------
    const WRITE_TASKS = [
        {
            id: 'w1', category: 'Present Simple: звичка', context: 'Розповідаєш про свій ранок.',
            sentence: 'Every morning I ___ my emails first.', verb: 'check',
            translation: 'Щоранку я насамперед перевіряю пошту.',
            answers: ['check'], hint: 'Every morning — звичка.',
            explanation: 'Звичка → Present Simple: I check.'
        },
        {
            id: 'w2', category: 'Present Continuous: зараз', context: 'Пошепки, біля дитячої кімнати.',
            sentence: 'Shh! The baby ___.', verb: 'sleep',
            translation: 'Тсс! Дитина спить.',
            answers: ['is sleeping'], hint: 'Відбувається просто зараз.',
            explanation: 'Зараз → is sleeping.'
        },
        {
            id: 'w3', category: '-s для he / she / it', context: 'Представляєш нову колегу.',
            sentence: 'Olena ___ English and Polish fluently.', verb: 'speak',
            translation: 'Олена вільно говорить англійською та польською.',
            answers: ['speaks'], hint: 'She → не забудь закінчення.',
            explanation: 'Факт, she → speaks.'
        },
        {
            id: 'w4', category: 'Present Continuous: зараз', context: 'Менеджер питає, чим зайнята команда.',
            sentence: 'Right now we ___ the new release.', verb: 'test',
            translation: 'Зараз ми тестуємо новий реліз.',
            answers: ['are testing'], hint: 'Right now + we.',
            explanation: 'Зараз, we → are testing.'
        },
        {
            id: 'w5', category: 'Дієслова стану', context: 'Колега пояснює складну тему.',
            sentence: 'Sorry, I ___ this part — can you explain it again?', verb: 'not understand',
            translation: 'Вибач, я не розумію цю частину — можеш пояснити ще раз?',
            answers: ['do not understand'], hint: 'Дієслово стану — без -ing.',
            explanation: 'Стан → Present Simple: don\'t understand.'
        },
        {
            id: 'w6', category: 'Present Simple: розклад', context: 'Новачок питає про регулярні мітинги.',
            sentence: 'Our planning ___ at 10 every Monday.', verb: 'start',
            translation: 'Наше планування починається щопонеділка о 10.',
            answers: ['starts'], hint: 'Розклад + it.',
            explanation: 'Розклад → starts.'
        },
        {
            id: 'w7', category: 'Present Continuous: плани', context: 'Колега кличе на вечірку завтра.',
            sentence: 'I can\'t — I ___ my parents tomorrow evening.', verb: 'visit',
            translation: 'Не можу — завтра ввечері я їду до батьків.',
            answers: ['am visiting'], hint: 'Вже домовлено → не will.',
            explanation: 'Домовленість на майбутнє → am visiting.'
        },
        {
            id: 'w8', category: 'Past Simple', context: 'Стендап, звіт про вчора.',
            sentence: 'Yesterday I ___ three critical bugs.', verb: 'find',
            translation: 'Учора я знайшов три критичні баги.',
            answers: ['found'], hint: 'Неправильне дієслово.',
            explanation: 'Yesterday → Past Simple: find → found.'
        },
        {
            id: 'w9', category: 'Заперечення в Past Simple', context: 'Пояснюєш, чому офіс був порожній.',
            sentence: 'We ___ to the office last Friday — everyone worked remotely.', verb: 'not go',
            translation: 'Минулої п\'ятниці ми не ходили в офіс — усі працювали віддалено.',
            answers: ['did not go'], hint: 'didn\'t + базова форма.',
            explanation: 'Заперечення в минулому → didn\'t go.'
        },
        {
            id: 'w10', category: 'Фон + подія', context: 'Розповідаєш смішну історію.',
            sentence: 'I ___ a shower when the doorbell rang.', verb: 'take',
            translation: 'Я був у душі, коли подзвонили у двері.',
            answers: ['was taking'], hint: 'Довга дія, яку перервали.',
            explanation: 'Фон → was taking, подія → rang.'
        },
        {
            id: 'w11', category: 'while', context: 'Описуєш, як команда готувалася до демо.',
            sentence: 'While she ___ the slides, I set up the demo environment.', verb: 'make',
            translation: 'Поки вона робила слайди, я налаштовував демо-середовище.',
            answers: ['was making'], hint: 'While + процес.',
            explanation: 'While → was making.'
        },
        {
            id: 'w12', category: 'Питання в Past Continuous', context: 'Учора о восьмій вечора друг не відповідав.',
            sentence: '___ at 8 pm yesterday? I called you twice.', verb: 'what / you / do',
            translation: 'Що ти робив учора о восьмій вечора? Я двічі тобі дзвонив.',
            answers: ['what were you doing'], hint: 'Процес у момент минулого + питання.',
            explanation: 'What were you doing…?'
        },
        {
            id: 'w13', category: 'Питання в Past Simple', context: 'Питаєш колегу після конференції.',
            sentence: '___ the conference yesterday?', verb: 'you / enjoy',
            translation: 'Тобі сподобалася вчорашня конференція?',
            answers: ['did you enjoy'], hint: 'Did + підмет + базова форма.',
            explanation: 'Did you enjoy…?'
        },
        {
            id: 'w14', category: 'Минулі звички', context: 'Співбесіда, питання про досвід.',
            sentence: 'When I was a student, I ___ in a café.', verb: 'work',
            translation: 'Коли я був студентом, я працював у кав\'ярні.',
            answers: ['worked', 'used to work'], hint: 'Колись так було, тепер ні.',
            explanation: 'Минула ситуація → worked (або used to work).'
        },
        {
            id: 'w15', category: 'Past Continuous: фон', context: 'Розповідаєш, чому взяв таксі.',
            sentence: 'It ___ when I left the office, so I took a taxi.', verb: 'rain',
            translation: 'Коли я вийшов з офісу, йшов дощ, тож я взяв таксі.',
            answers: ['was raining'], hint: 'Фон, який тривав.',
            explanation: 'Фон у минулому → was raining.'
        },
        {
            id: 'w16', category: 'Питання в Present Simple', context: 'Розмова про спорт з колегою.',
            sentence: 'How often ___ to the gym?', verb: 'you / go',
            translation: 'Як часто ти ходиш у спортзал?',
            answers: ['do you go'], hint: 'How often — звичка.',
            explanation: 'Звичка, питання → do you go?'
        }
    ];

    EP.registerTopic({
        id: 'present-past',
        title: 'Present & Past Tenses',
        brand: { main: 'Present & Past', accent: 'Simple · Continuous' },
        subtitle: 'Звичка чи процес, подія чи фон: чотири базові часи',
        footerTip: 'Порада: <b>Simple</b> — факт, звичка, подія; <b>Continuous</b> — процес «у кадрі». Дієслова стану (<b>know, need, want</b>) — без -ing.',
        modules: ['overview', 'versus', 'trainer', 'write'],

        overview: {
            tabLabel: '🧭 Карта',
            intro: {
                label: '💡 Дві осі: коли (зараз / минуле) і як (факт / процес)',
                visual: OVERVIEW_TL,
                html: [
                    '<b>Simple</b> — дія цілком: звичка, факт, завершена подія. <i>I work in IT. I fixed the bug.</i>',
                    '<b>Continuous</b> — дія в процесі, ніби відео на паузі: «саме в цей момент». <i>I\'m fixing the bug right now.</i>',
                    'Поєднай це з часом — теперішнім чи минулим — і отримаєш чотири часи, на яких тримається 80% розмовної англійської:',
                    gridHtml
                ]
            },
            columns: [
                { id: 'ps', label: 'PRESENT SIMPLE', hint: 'Звичка, факт, розклад', tone: 'emerald' },
                { id: 'pc', label: 'PRESENT CONTINUOUS', hint: 'Зараз, тимчасово, плани', tone: 'violet' },
                { id: 'pas', label: 'PAST SIMPLE', hint: 'Завершено, відомо коли', tone: 'sky' },
                { id: 'pac', label: 'PAST CONTINUOUS', hint: 'Процес у моменті минулого', tone: 'amber' }
            ],
            items: ITEMS
        },

        versus: {
            tabLabel: '⚔️ Битва',
            title: '⚔️ Битва часів: Simple чи Continuous?',
            description: 'Обери пару і подивись, як один і той самий зміст змінюється від форми дієслова.',
            pairs: VERSUS_PAIRS
        },

        trainer: {
            tabLabel: '🎯 Тренажер',
            filters: [
                { id: 'present', label: 'Теперішній', match: { type: 'present' } },
                { id: 'past', label: 'Минулий', match: { type: 'past' } },
                { id: 'grammar', label: 'Форми: -s, do / did, was / were', match: { type: 'grammar' } },
                { id: 'tricky', label: '🔥 Складні випадки', match: { tricky: true } }
            ],
            questions: QUESTIONS_DB
        },

        write: {
            tabLabel: '✍️ Написати',
            intro: {
                label: '✍️ Постав дієслово в правильний час',
                html: [
                    'У дужках — дієслово (а в питаннях — підмет і дієслово). Обери час за ситуацією й маркерами: <i>every day</i>, <i>right now</i>, <i>yesterday</i>, <i>when / while</i>.',
                    'Скорочення (<i>don\'t</i>, <i>I\'m</i>) теж зараховуються.'
                ]
            },
            tasks: WRITE_TASKS
        }
    });
})();
