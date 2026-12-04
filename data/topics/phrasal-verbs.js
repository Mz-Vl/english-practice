/**
 * Topic: Phrasal Verbs (the most useful ones for work and everyday life).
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

    const CHIP = 'px-2 py-1 rounded-lg text-xs font-semibold';
    const particlesHtml = `
        <div class="mt-3 flex flex-wrap gap-1.5" data-testid="particle-meanings">
            <span class="${CHIP} bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200"><b>up</b> — до кінця, з'явитися, підготувати</span>
            <span class="${CHIP} bg-violet-100 text-violet-800 dark:bg-violet-900/60 dark:text-violet-200"><b>out</b> — знайти, вичерпати, назовні</span>
            <span class="${CHIP} bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-200"><b>off</b> — зупинити, відкласти · <b>on</b> — продовжити</span>
            <span class="${CHIP} bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200"><b>back</b> — назад · <b>into</b> — всередину · <b>over</b> — переглянути</span>
        </div>
        <p class="mt-3 text-sm"><b>Займенник — всередину:</b> <i>set up the laptop</i> = <i>set the laptop up</i>, але тільки <i>set <b>it</b> up</i> (не <s>set up it</s>).</p>`;

    // Memory pictures (rendered by assets/js/core/visuals.js).
    const tl = (title, marks, caption) => ({ type: 'timeline', title, marks, caption });
    const tr = (title, fromLabel, from, toLabel, to, caption) => ({ type: 'transform', title, fromLabel, from, toLabel, to, caption });
    /** A word of a transform: same `k` in both sentences = the same word moving. */
    const T = (t, k, hl) => ({ t, k: k || t, hl: !!hl });
    const at = (scale, active, caption) => Object.assign({}, scale, { active }, caption ? { caption } : {});

    const SPLIT = tr('Займенник стає всередину', 'Іменник', [T('set', 'set'), T('up', 'up'), T('the environment', 'obj')],
        'Займенник', [T('set', 'set'), T('it', 'obj', true), T('up', 'up')],
        'set up the server = set the server up, але тільки set it up (не set up it).');
    const PUT_CALL = tl('Перенести чи скасувати?', [
        { kind: 'point', at: 60, label: 'зустріч була запланована тут', tone: 'sky' },
        { kind: 'arrow', from: 60, to: 88, label: 'put off — перенесли пізніше', tone: 'amber' },
        { kind: 'point', at: 60, label: 'call off — скасували ✗', tone: 'rose' }
    ]);

    // -------------------------------------------------------------
    // 1. OVERVIEW: grouped by the meaning of the particle
    // -------------------------------------------------------------
    const ITEMS = [
        {
            id: 'set_up', column: 'up',
            visual: SPLIT,
            name: 'set up', short: 'Налаштувати, організувати',
            flow: [{ label: 'Що', value: 'середовище, зустріч, акаунт' }, { label: 'Займенник', value: 'set it up' }],
            formula: [
                { label: 'Значення', value: 'set up sth — налаштувати / організувати / заснувати' },
                { label: 'Порядок', value: 'set up the meeting · set the meeting up · set it up' }
            ],
            essence: 'Підготувати щось до роботи: середовище, акаунт, зустріч, компанію.',
            nuance: 'Up тут означає «підготувати повністю». Іменник setup (разом) — «налаштування», дієслово set up — окремо.',
            markers: ['set up a meeting', 'set up the environment', 'set up a company'],
            scenarioTag: 'Онбординг',
            exampleEn: `Can you help me ${pv('set up')} the test environment?`,
            exampleUa: 'Допоможеш мені налаштувати тестове середовище?',
            exampleWhy: 'Підготувати середовище до роботи → set up.'
        },
        {
            id: 'come_up_with', column: 'up',
            name: 'come up with', short: 'Вигадати, придумати',
            flow: [{ label: 'Що', value: 'ідею, рішення, план' }, { label: 'Порядок', value: 'не розділяється' }],
            formula: [
                { label: 'Значення', value: 'come up with sth — вигадати, запропонувати' },
                { label: 'Порядок', value: 'come up with an idea / come up with it' }
            ],
            essence: 'Придумати ідею, рішення чи план — ніби «підняти» його з голови.',
            nuance: 'Три слова, які не розділяються. Без with — come up = «виникнути»: «Something came up» (щось трапилося).',
            markers: ['come up with an idea', 'come up with a solution', 'something came up'],
            scenarioTag: 'Брейншторм',
            exampleEn: `She ${pv('came up with')} a brilliant way to test it.`,
            exampleUa: 'Вона придумала блискучий спосіб це протестувати.',
            exampleWhy: 'Придумала рішення → came up with.'
        },
        {
            id: 'give_up', column: 'up',
            name: 'give up', short: 'Кинути, здатися',
            flow: [{ label: 'Звичку', value: 'give up smoking' }, { label: 'Взагалі', value: "Don't give up!" }],
            formula: [
                { label: 'Значення', value: 'give up (sth / V-ing) — кинути, перестати; здатися' },
                { label: 'Порядок', value: 'give up smoking · give it up' }
            ],
            essence: 'Перестати робити щось або припинити спроби.',
            nuance: 'Після give up — іменник або V-ing: give up smoking (не to smoke). Give up on sb — втратити віру в когось.',
            markers: ['give up smoking', "don't give up", 'give up on'],
            scenarioTag: 'Мотивація',
            exampleEn: `${pv("Don't give up")} — you're almost there!`,
            exampleUa: 'Не здавайся — ти майже у цілі!',
            exampleWhy: 'Не припиняй спроби → don\'t give up.'
        },
        {
            id: 'catch_up', column: 'up',
            name: 'catch up', short: 'Наздогнати; поспілкуватися',
            flow: [{ label: 'Робота', value: 'catch up on emails' }, { label: 'Друзі', value: "Let's catch up!" }],
            formula: [
                { label: 'Наздогнати', value: 'catch up with sb · catch up on sth' },
                { label: 'Поспілкуватися', value: "Let's catch up (over coffee)" }
            ],
            essence: 'Надолужити пропущене або поговорити з кимось після довгої перерви.',
            nuance: '«Let\'s catch up» — дуже поширене в робочому й дружньому спілкуванні: обмінятися новинами. Catch-up (іменник) — коротка зустріч.',
            markers: ["let's catch up", 'catch up on emails', 'a quick catch-up'],
            scenarioTag: 'Старий друг',
            exampleEn: `We haven't talked for ages — let's ${pv('catch up')} over coffee!`,
            exampleUa: 'Ми сто років не говорили — давай зустрінемося на каву й поспілкуємося!',
            exampleWhy: 'Обмінятися новинами після перерви → catch up.'
        },
        {
            id: 'figure_out', column: 'out',
            name: 'figure out', short: 'Розібратися, зрозуміти',
            flow: [{ label: 'Як', value: 'подумавши' }, { label: 'Що', value: 'причину, рішення' }],
            formula: [
                { label: 'Значення', value: 'figure out sth — розібратися, знайти рішення' },
                { label: 'Порядок', value: 'figure out why… · figure it out' }
            ],
            essence: 'Зрозуміти щось складне власними зусиллями: подумавши, проаналізувавши.',
            nuance: 'Найкорисніше дієслово для QA: figure out why the test fails. Порівняй: find out — просто дізнатися факт.',
            markers: ['figure out why', 'figure out how', "I'll figure it out"],
            scenarioTag: 'Дебаг',
            exampleEn: `I still can't ${pv('figure out')} why this test is flaky.`,
            exampleUa: 'Я досі не можу зрозуміти, чому цей тест нестабільний.',
            exampleWhy: 'Розібратися в причині, подумавши → figure out.'
        },
        {
            id: 'find_out', column: 'out',
            name: 'find out', short: 'Дізнатися (факт)',
            flow: [{ label: 'Як', value: 'почув, прочитав, спитав' }, { label: 'Що', value: 'новину, факт' }],
            formula: [
                { label: 'Значення', value: 'find out (sth / that… / when…) — дізнатися' },
                { label: 'Порядок', value: 'find out the truth · find it out' }
            ],
            essence: 'Отримати інформацію, яку ти не знав: прочитав, почув, спитав.',
            nuance: 'Не «знайти»! Find = знайти річ, find out = дізнатися факт. «I found out that the release was moved» — дізнався.',
            markers: ['find out that', 'find out when', 'I just found out'],
            scenarioTag: 'Новини',
            exampleEn: `I just ${pv('found out')} that the release was moved to Friday.`,
            exampleUa: 'Я щойно дізнався, що реліз перенесли на п\'ятницю.',
            exampleWhy: 'Отримав інформацію → found out.'
        },
        {
            id: 'run_out_of', column: 'out',
            name: 'run out of', short: 'Закінчитися (запас)',
            flow: [{ label: 'Підмет', value: 'хто залишився без' }, { label: 'Що', value: 'час, кава, гроші' }],
            formula: [
                { label: 'Значення', value: 'run out of sth — у когось закінчилося щось' },
                { label: 'Без об\'єкта', value: 'Time is running out. (Час спливає.)' }
            ],
            essence: 'Залишитися без чогось: часу, кави, грошей, місця на диску.',
            nuance: 'Підмет — той, у кого закінчилося: «We\'ve run out of coffee» (у нас закінчилася кава). Не забувай of перед тим, що закінчилось.',
            markers: ['run out of time', 'run out of coffee', 'running out of space'],
            scenarioTag: 'Офісна кухня',
            exampleEn: `We've ${pv('run out of')} coffee again!`,
            exampleUa: 'У нас знову закінчилася кава!',
            exampleWhy: 'Запас вичерпано → run out of.'
        },
        {
            id: 'point_out', column: 'out',
            name: 'point out', short: 'Вказати, звернути увагу',
            flow: [{ label: 'Що', value: 'помилку, ризик, факт' }, { label: 'Тон', value: 'нейтральний, ввічливий' }],
            formula: [
                { label: 'Значення', value: 'point out sth / that… — звернути увагу' },
                { label: 'Порядок', value: 'point out a mistake · point it out' }
            ],
            essence: 'Звернути чиюсь увагу на щось важливе: помилку, ризик, деталь.',
            nuance: 'Ідеальне дієслово для код-рев\'ю й баг-репортів: ввічливо, без звинувачення. «Thanks for pointing that out!»',
            markers: ['point out a bug', 'as you pointed out', 'thanks for pointing that out'],
            scenarioTag: 'Код-рев\'ю',
            exampleEn: `Thanks for ${pv('pointing out')} the edge case — I missed it.`,
            exampleUa: 'Дякую, що звернув увагу на граничний випадок — я його пропустив.',
            exampleWhy: 'Звернути увагу на деталь → point out.'
        },
        {
            id: 'put_off', column: 'off_on',
            visual: PUT_CALL,
            name: 'put off', short: 'Відкласти',
            flow: [{ label: 'Що', value: 'зустріч, рішення, справу' }, { label: 'Далі', value: 'V-ing' }],
            formula: [
                { label: 'Значення', value: 'put off sth / V-ing — відкласти на потім' },
                { label: 'Порядок', value: 'put off the meeting · put it off' }
            ],
            essence: 'Перенести на пізніше — часто те, що не хочеться робити.',
            nuance: 'Після put off — V-ing: «I keep putting off going to the dentist». Схоже на postpone, але розмовніше.',
            markers: ['put off until', 'keep putting off', 'put it off'],
            scenarioTag: 'Прокрастинація',
            exampleEn: `I keep ${pv('putting off')} writing the documentation.`,
            exampleUa: 'Я весь час відкладаю написання документації.',
            exampleWhy: 'Відкладати на потім → putting off + V-ing.'
        },
        {
            id: 'call_off', column: 'off_on',
            visual: PUT_CALL,
            name: 'call off', short: 'Скасувати',
            flow: [{ label: 'Що', value: 'зустріч, подію, страйк' }, { label: '≈', value: 'cancel' }],
            formula: [
                { label: 'Значення', value: 'call off sth — скасувати' },
                { label: 'Порядок', value: 'call off the meeting · call it off' }
            ],
            essence: 'Скасувати заплановану подію — її не буде взагалі.',
            nuance: 'Не плутай: put off — перенести (буде пізніше), call off — скасувати (не буде).',
            markers: ['call off the meeting', 'the match was called off', 'call it off'],
            scenarioTag: 'Календар',
            exampleEn: `The client ${pv('called off')} the demo — they're all sick.`,
            exampleUa: 'Клієнт скасував демо — вони всі захворіли.',
            exampleWhy: 'Демо не буде → called off.'
        },
        {
            id: 'carry_on', column: 'off_on',
            name: 'carry on / go on', short: 'Продовжувати',
            flow: [{ label: 'Робити далі', value: 'carry on + V-ing' }, { label: 'Відбуватися', value: "What's going on?" }],
            formula: [
                { label: 'Значення', value: 'carry on / go on (with sth / V-ing) — продовжувати' },
                { label: 'Розмова', value: "What's going on? — Що відбувається?" }
            ],
            essence: 'Продовжувати робити те, що робив.',
            nuance: '«Please, carry on» / «Go on» — ввічливо попросити співрозмовника продовжити. «What\'s going on?» — що тут відбувається?',
            markers: ['carry on', 'go on', "what's going on", 'carry on with'],
            scenarioTag: 'Мітинг',
            exampleEn: `Sorry for interrupting — please ${pv('carry on')}.`,
            exampleUa: 'Вибач, що перебив, — продовжуй, будь ласка.',
            exampleWhy: 'Продовжити говорити → carry on.'
        },
        {
            id: 'turn_down', column: 'off_on',
            name: 'turn down / turn off', short: 'Відхилити / вимкнути',
            flow: [{ label: 'turn down', value: 'відхилити, зменшити' }, { label: 'turn off', value: 'вимкнути' }],
            formula: [
                { label: 'turn down', value: 'turn down an offer · turn the music down' },
                { label: 'turn off / on', value: 'turn off the lights · turn it on' }
            ],
            essence: 'Turn down — відмовитися від пропозиції або зробити тихіше; turn off — вимкнути.',
            nuance: '«I turned down the offer» — відмовився від оферу. «Turn the volume down» — тихіше; «turn it off» — зовсім вимкни.',
            markers: ['turn down an offer', 'turn it down', 'turn off notifications'],
            scenarioTag: 'Офер',
            exampleEn: `I ${pv('turned down')} the offer because of the long commute.`,
            exampleUa: 'Я відмовився від оферу через довгу дорогу на роботу.',
            exampleWhy: 'Відхилити пропозицію → turned down.'
        },
        {
            id: 'look_into', column: 'other',
            name: 'look into', short: 'Розібратися, дослідити',
            flow: [{ label: 'Що', value: 'проблему, баг, питання' }, { label: 'Порядок', value: 'не розділяється' }],
            formula: [
                { label: 'Значення', value: 'look into sth — вивчити, розслідувати' },
                { label: 'Порядок', value: 'look into the issue · look into it' }
            ],
            essence: 'Уважно вивчити проблему, щоб знайти причину чи рішення.',
            nuance: 'Стандартна фраза в тікетах: «I\'ll look into it» — я розберуся. Look for — шукати (річ), look after — доглядати.',
            markers: ["I'll look into it", 'look into the issue', 'we are looking into'],
            scenarioTag: 'Тікет',
            exampleEn: `Thanks for the report — we're ${pv('looking into')} it.`,
            exampleUa: 'Дякуємо за звіт — ми розбираємося.',
            exampleWhy: 'Вивчаємо проблему → looking into.'
        },
        {
            id: 'get_back_to', column: 'other',
            name: 'get back to', short: 'Відповісти пізніше',
            flow: [{ label: 'Кому', value: 'get back to sb' }, { label: 'Коли', value: 'коли буде відповідь' }],
            formula: [
                { label: 'Значення', value: 'get back to sb — повернутися з відповіддю' },
                { label: 'Порядок', value: "I'll get back to you (on that)" }
            ],
            essence: 'Відповісти пізніше, коли з\'ясуєш деталі.',
            nuance: 'Must-have для робочої переписки: «Let me check and get back to you». Звучить професійно й ввічливо.',
            markers: ["I'll get back to you", 'get back to me', 'get back to you on that'],
            scenarioTag: 'Лист клієнту',
            exampleEn: `Let me check with the team and ${pv('get back to')} you tomorrow.`,
            exampleUa: 'Дай мені уточнити в команди, і я відпишу тобі завтра.',
            exampleWhy: 'Відповісти пізніше → get back to you.'
        },
        {
            id: 'go_over', column: 'other',
            name: 'go over', short: 'Переглянути, пройтися',
            flow: [{ label: 'Що', value: 'план, нотатки, код' }, { label: 'Як', value: 'уважно, ще раз' }],
            formula: [
                { label: 'Значення', value: 'go over sth — переглянути, перевірити' },
                { label: 'Порядок', value: 'go over the plan · go over it' }
            ],
            essence: 'Уважно переглянути щось ще раз — план, документ, нотатки.',
            nuance: 'Не розділяється: go over it (не go it over). Схоже на review, але розмовніше.',
            markers: ['go over the plan', 'go over it again', "let's go over"],
            scenarioTag: 'Перед демо',
            exampleEn: `Let's ${pv('go over')} the test plan before the demo.`,
            exampleUa: 'Давай переглянемо тест-план перед демо.',
            exampleWhy: 'Пройтися по плану ще раз → go over.'
        },
        {
            id: 'run_into', column: 'other',
            name: 'run into', short: 'Випадково зустріти; натрапити',
            flow: [{ label: 'Людину', value: 'випадково зустріти' }, { label: 'Проблему', value: 'зіткнутися' }],
            formula: [
                { label: 'Людина', value: 'run into sb (= bump into sb)' },
                { label: 'Проблема', value: 'run into problems / issues' }
            ],
            essence: 'Неочікувано зустріти когось або зіткнутися з проблемою.',
            nuance: '«We ran into some issues during the migration» — дуже типово для статус-апдейтів.',
            markers: ['run into sb', 'run into problems', 'bump into'],
            scenarioTag: 'Випадкова зустріч',
            exampleEn: `I ${pv('ran into')} my old teammate at the airport!`,
            exampleUa: 'Я випадково зустрів колишнього колегу в аеропорту!',
            exampleWhy: 'Неочікувана зустріч → ran into.'
        }
    ];

    // -------------------------------------------------------------
    // 2. VERSUS
    // -------------------------------------------------------------
    const VERSUS_PAIRS = [
        {
            id: 'find_out_vs_figure_out',
            title: 'find out vs figure out',
            subtitle: 'Дізнатися чи розібратися?',
            leftName: 'find out', leftTag: 'Отримати інформацію',
            leftRule: 'Тобі сказали, ти прочитав чи спитав — і тепер знаєш.',
            leftExample: `I ${L('found out')} that the API changed.`,
            leftUa: 'Я дізнався, що API змінилося. (прочитав у чаті)',
            rightName: 'figure out', rightTag: 'Зрозуміти самому',
            rightRule: 'Ти аналізуєш, думаєш, дебажиш — і доходиш до відповіді.',
            rightExample: `I ${R('figured out')} why the tests were failing.`,
            rightUa: 'Я розібрався, чому падали тести. (сам знайшов причину)',
            lifehack: 'Можна дізнатися з чату? → find out. Довелося думати й копати? → figure out.'
        },
        {
            id: 'put_off_vs_call_off',
            visual: PUT_CALL,
            title: 'put off vs call off',
            subtitle: 'Перенести чи скасувати?',
            leftName: 'put off', leftTag: 'Буде пізніше',
            leftRule: 'Подію перенесли, але вона відбудеться.',
            leftExample: `We ${L('put off')} the release until next week.`,
            leftUa: 'Ми перенесли реліз на наступний тиждень.',
            rightName: 'call off', rightTag: 'Не буде взагалі',
            rightRule: 'Подію скасували повністю.',
            rightExample: `They ${R('called off')} the conference.`,
            rightUa: 'Вони скасували конференцію.',
            lifehack: 'Є «until / to + дата»? → put off (= postpone). Немає нової дати? → call off (= cancel).'
        },
        {
            id: 'look_for_vs_look_into',
            title: 'look for vs look into vs look after',
            subtitle: 'Шукати, розслідувати чи доглядати?',
            leftName: 'look for', leftTag: 'Шукати',
            leftRule: 'Шукати річ чи людину, яку загубив або хочеш знайти.',
            leftExample: `I'm ${L('looking for')} my keys.`,
            leftUa: 'Я шукаю ключі.',
            rightName: 'look into', rightTag: 'Розібратися',
            rightRule: 'Вивчати проблему, щоб зрозуміти причину.',
            rightExample: `We're ${R('looking into')} the crash.`,
            rightUa: 'Ми розбираємося з падінням.',
            lifehack: 'А ще look after — доглядати (look after the kids), look up — шукати в довіднику (look it up). Частка повністю змінює зміст!'
        },
        {
            id: 'turn_down_vs_turn_off',
            title: 'turn down vs turn off',
            subtitle: 'Відхилити / тихіше чи вимкнути?',
            leftName: 'turn down', leftTag: 'Відмовити / тихіше',
            leftRule: 'Відхилити пропозицію або зменшити (гучність, температуру).',
            leftExample: `She ${L('turned down')} the job offer.`,
            leftUa: 'Вона відмовилася від пропозиції роботи.',
            rightName: 'turn off', rightTag: 'Вимкнути',
            rightRule: 'Повністю вимкнути пристрій чи функцію.',
            rightExample: `${R('Turn off')} notifications during the meeting.`,
            rightUa: 'Вимкни сповіщення під час зустрічі.',
            lifehack: 'down — менше (тихіше, або «ні» на пропозицію); off — зовсім вимкнено; on — увімкнено; up — гучніше.'
        },
        {
            id: 'run_out_vs_run_into',
            title: 'run out of vs run into',
            subtitle: 'Закінчилося чи натрапив?',
            leftName: 'run out of', leftTag: 'Запас вичерпано',
            leftRule: 'Чогось більше немає.',
            leftExample: `We ${L('ran out of')} time.`,
            leftUa: 'У нас закінчився час.',
            rightName: 'run into', rightTag: 'Натрапити',
            rightRule: 'Неочікувано зустріти когось або зіткнутися з проблемою.',
            rightExample: `We ${R('ran into')} a strange bug.`,
            rightUa: 'Ми натрапили на дивний баг.',
            lifehack: 'out of — «назовні з запасу» (нічого не лишилося); into — «всередину» (врізався в когось / у проблему).'
        },
        {
            id: 'separable',
            visual: SPLIT,
            title: 'set it up vs look into it',
            subtitle: 'Куди ставити займенник?',
            leftName: 'Розділювані', leftTag: 'Займенник — всередину',
            leftRule: 'Set up, figure out, put off, call off, turn down: займенник стоїть між дієсловом і часткою.',
            leftExample: `This is the new laptop — can you ${L('set it up')}?`,
            leftUa: 'Це новий ноутбук — налаштуєш його?',
            rightName: 'Нерозділювані', rightTag: 'Займенник — в кінці',
            rightRule: 'Look into, look after, go over, run into, come up with: займенник іде після частки.',
            rightExample: `That's a weird bug — I'll ${R('look into it')}.`,
            rightUa: 'Дивний баг — я з ним розберуся.',
            lifehack: '«Set up it» ✗ — найчастіша помилка. Сумніваєшся? Із займенником (it, them, him) у розділюваних дієсловах частка завжди йде після нього.'
        }
    ];

    // -------------------------------------------------------------
    // 3. TRAINER QUESTIONS (24 REAL-LIFE SITUATIONS)
    // -------------------------------------------------------------
    const QUESTIONS_DB = [
        {
            id: 1, type: 'particle', tricky: false, category: 'set up',
            context: 'Перший день на новій роботі, просиш допомоги колегу.',
            sentence: 'Can you help me set ___ the test environment?',
            translation: 'Допоможеш мені налаштувати тестове середовище?',
            options: ['up', 'out', 'off', 'on'], correct: 0, tenseName: 'set up',
            explanation: 'Налаштувати, підготувати до роботи → set up.', visualHint: 'up = підготувати повністю'
        },
        {
            id: 2, type: 'particle', tricky: false, category: 'figure out',
            context: 'Тест то проходить, то падає, і ти не розумієш чому.',
            sentence: 'I can\'t figure ___ why this test is flaky.',
            translation: 'Не можу зрозуміти, чому цей тест нестабільний.',
            options: ['up', 'out', 'off', 'in'], correct: 1, tenseName: 'figure out',
            explanation: 'Розібратися, знайти відповідь → figure out.', visualHint: 'out = знайти, «витягнути» відповідь'
        },
        {
            id: 3, type: 'particle', tricky: false, category: 'run out of',
            context: 'Заходиш на офісну кухню, а кавоварка порожня.',
            sentence: 'We\'ve run ___ of coffee again!',
            translation: 'У нас знову закінчилася кава!',
            options: ['out', 'off', 'down', 'over'], correct: 0, tenseName: 'run out of',
            explanation: 'Запас вичерпано → run out of.', visualHint: 'out = нічого не лишилося'
        },
        {
            id: 4, type: 'particle', tricky: true, category: 'call off',
            context: 'Клієнт написав, що демо не буде — вся команда захворіла.',
            sentence: 'The client called ___ the demo.',
            translation: 'Клієнт скасував демо.',
            options: ['off', 'out', 'up', 'down'], correct: 0, tenseName: 'call off',
            explanation: 'Скасувати → call off. Call up — подзвонити, call out — покликати / публічно розкритикувати.', visualHint: 'off = зупинити, скасувати'
        },
        {
            id: 5, type: 'particle', tricky: true, category: 'look into',
            context: 'Відповідаєш на баг-репорт від користувача.',
            sentence: 'Thanks for reporting this — I\'ll look ___ it today.',
            translation: 'Дякую за звіт — сьогодні розберуся з цим.',
            options: ['into', 'after', 'for', 'up'], correct: 0, tenseName: 'look into',
            explanation: 'Розібратися з проблемою → look into. Look for — шукати, look after — доглядати, look up — шукати в довіднику.', visualHint: 'into = зазирнути всередину'
        },
        {
            id: 6, type: 'particle', tricky: false, category: 'get back to',
            context: 'Клієнт питає про терміни, а ти ще не знаєш відповіді.',
            sentence: 'Let me check with the team and get ___ to you.',
            translation: 'Дай мені уточнити в команди, і я тобі відпишу.',
            options: ['back', 'up', 'on', 'over'], correct: 0, tenseName: 'get back to',
            explanation: 'Повернутися з відповіддю → get back to sb.', visualHint: 'back = повернутися до розмови'
        },
        {
            id: 7, type: 'particle', tricky: false, category: 'carry on',
            context: 'Ти випадково перебив колегу на зустрічі.',
            sentence: 'Sorry for interrupting — please carry ___.',
            translation: 'Вибач, що перебив, — продовжуй, будь ласка.',
            options: ['on', 'out', 'off', 'up'], correct: 0, tenseName: 'carry on',
            explanation: 'Продовжувати → carry on. (Carry out — виконати план чи експеримент.)', visualHint: 'on = продовжувати'
        },
        {
            id: 8, type: 'particle', tricky: false, category: 'go over',
            context: 'За годину демо для клієнта.',
            sentence: 'Let\'s go ___ the test plan once more before the demo.',
            translation: 'Давай ще раз переглянемо тест-план перед демо.',
            options: ['over', 'out', 'off', 'up'], correct: 0, tenseName: 'go over',
            explanation: 'Переглянути, пройтися ще раз → go over.', visualHint: 'over = пройтися зверху донизу'
        },
        {
            id: 9, type: 'particle', tricky: true, category: 'come up with',
            context: 'На брейнштормі колега запропонувала геніальне рішення.',
            sentence: 'She came up ___ a brilliant idea.',
            translation: 'Вона придумала блискучу ідею.',
            options: ['with', 'for', 'on', 'to'], correct: 0, tenseName: 'come up with',
            explanation: 'Вигадати → come up WITH. Без with — come up = виникнути («Something came up»).', visualHint: 'come up + with + ідея'
        },
        {
            id: 10, type: 'meaning', tricky: true, category: 'find out vs figure out',
            context: 'Ти прочитав у робочому чаті, що реліз перенесли.',
            sentence: 'I just ___ that the release was moved to Friday.',
            translation: 'Я щойно дізнався, що реліз перенесли на п\'ятницю.',
            options: ['found out', 'figured out', 'looked into', 'pointed out'], correct: 0, tenseName: 'find out',
            explanation: 'Отримав інформацію з чату → found out. Figure out — коли сам доходиш до відповіді, аналізуючи.', visualHint: '[Чат] ──▶ знаю → find out'
        },
        {
            id: 11, type: 'meaning', tricky: true, category: 'turn down',
            context: 'Тобі запропонували роботу, але зарплата виявилася надто низькою.',
            sentence: 'I ___ the offer because the salary was too low.',
            translation: 'Я відмовився від пропозиції, бо зарплата була надто низька.',
            options: ['turned down', 'turned off', 'put off', 'called off'], correct: 0, tenseName: 'turn down',
            explanation: 'Відхилити пропозицію → turn down. Turn off — вимкнути, put off — відкласти, call off — скасувати подію.', visualHint: 'Пропозиція ──✗──▶ turn down'
        },
        {
            id: 12, type: 'meaning', tricky: true, category: 'put off vs call off',
            context: 'Збірка нестабільна, тому реліз переносять на тиждень.',
            sentence: 'We had to ___ the release until next week.',
            translation: 'Нам довелося перенести реліз на наступний тиждень.',
            options: ['put off', 'call off', 'give up', 'turn down'], correct: 0, tenseName: 'put off',
            explanation: 'Є нова дата (until next week) → перенести → put off. Call off — скасувати без нової дати.', visualHint: '[Реліз] ──▶ наступний тиждень → put off'
        },
        {
            id: 13, type: 'meaning', tricky: false, category: 'give up',
            context: 'Друг третій тиждень готується до сертифікації й хоче все кинути.',
            sentence: 'Don\'t ___! You\'re almost there.',
            translation: 'Не здавайся! Ти майже у цілі.',
            options: ['give up', 'give out', 'take off', 'set up'], correct: 0, tenseName: 'give up',
            explanation: 'Здаватися, кидати спроби → give up.', visualHint: 'give up = здатися'
        },
        {
            id: 14, type: 'meaning', tricky: false, category: 'run into',
            context: 'В аеропорту несподівано побачив колишнього колегу.',
            sentence: 'I ___ my old teammate at the airport yesterday!',
            translation: 'Учора я випадково зустрів колишнього колегу в аеропорту!',
            options: ['ran into', 'ran out of', 'looked into', 'came up with'], correct: 0, tenseName: 'run into',
            explanation: 'Неочікувано зустріти → run into (або bump into).', visualHint: '🚶‍♂️💥🚶 → run into'
        },
        {
            id: 15, type: 'meaning', tricky: false, category: 'point out',
            context: 'На код-рев\'ю колега помітила помилку в логіці.',
            sentence: 'During the review, she ___ a critical flaw in the logic.',
            translation: 'Під час рев\'ю вона вказала на критичну помилку в логіці.',
            options: ['pointed out', 'found out', 'figured out', 'set up'], correct: 0, tenseName: 'point out',
            explanation: 'Звернути чиюсь увагу на щось → point out.', visualHint: '👉 помилка → point out'
        },
        {
            id: 16, type: 'meaning', tricky: false, category: 'catch up',
            context: 'Пишеш другові, з яким давно не бачився.',
            sentence: 'Let\'s ___ over coffee — I haven\'t seen you for ages!',
            translation: 'Давай зустрінемося на каву й поспілкуємося — сто років тебе не бачив!',
            options: ['catch up', 'set up', 'carry on', 'put off'], correct: 0, tenseName: 'catch up',
            explanation: 'Поспілкуватися, обмінятися новинами після перерви → catch up.', visualHint: '☕ + новини → catch up'
        },
        {
            id: 17, type: 'meaning', tricky: false, category: 'look after',
            context: 'Їдеш у відпустку й просиш сусідку подбати про кота.',
            sentence: 'Could you ___ my cat while I\'m on holiday?',
            translation: 'Можеш доглянути мого кота, поки я у відпустці?',
            options: ['look after', 'look for', 'look into', 'look up'], correct: 0, tenseName: 'look after',
            explanation: 'Доглядати, піклуватися → look after.', visualHint: '🐈 + турбота → look after'
        },
        {
            id: 18, type: 'meaning', tricky: false, category: 'look for',
            context: 'Вже запізнюєшся, а ключів ніде немає.',
            sentence: 'I\'m ___ my keys — have you seen them?',
            translation: 'Я шукаю ключі — ти їх не бачив?',
            options: ['looking for', 'looking after', 'looking into', 'looking up'], correct: 0, tenseName: 'look for',
            explanation: 'Шукати річ → look for.', visualHint: '🔑❓ → look for'
        },
        {
            id: 19, type: 'grammar', tricky: true, category: 'Займенник усередині',
            context: 'Приносиш колезі новий ноутбук.',
            sentence: 'This is the new laptop. Can you set ___?',
            translation: 'Це новий ноутбук. Налаштуєш його?',
            options: ['it up', 'up it', 'it', 'up'], correct: 0, tenseName: 'set it up',
            explanation: 'У розділюваних фразових займенник ставимо між дієсловом і часткою: set it up. «Set up it» — помилка.', visualHint: 'set + it + up'
        },
        {
            id: 20, type: 'grammar', tricky: true, category: 'Займенник усередині',
            context: 'Повідомляєш, що зустрічі не буде.',
            sentence: 'The meeting is cancelled — they called ___.',
            translation: 'Зустріч скасовано — її скасували.',
            options: ['it off', 'off it', 'off', 'it'], correct: 0, tenseName: 'call it off',
            explanation: 'Займенник — між дієсловом і часткою: call it off.', visualHint: 'call + it + off'
        },
        {
            id: 21, type: 'grammar', tricky: true, category: 'look forward to + V-ing',
            context: 'Закінчуєш лист новому клієнту.',
            sentence: 'I\'m looking forward ___ you next week.',
            translation: 'З нетерпінням чекаю зустрічі з вами наступного тижня.',
            options: ['to seeing', 'to see', 'seeing', 'for seeing'], correct: 0, tenseName: 'look forward to',
            explanation: 'To тут — прийменник, а не частина інфінітива, тому далі V-ing: looking forward to seeing you.', visualHint: 'look forward to + V-ing'
        },
        {
            id: 22, type: 'grammar', tricky: true, category: 'put off + V-ing',
            context: 'Зізнаєшся, що вже місяць не можеш сісти за податкову декларацію.',
            sentence: 'I keep putting off ___ my tax return.',
            translation: 'Я весь час відкладаю заповнення податкової декларації.',
            options: ['doing', 'to do', 'do', 'done'], correct: 0, tenseName: 'put off + V-ing',
            explanation: 'Після put off (як і після give up, carry on) — дієслово з -ing.', visualHint: 'put off + V-ing'
        },
        {
            id: 23, type: 'particle', tricky: false, category: 'break down',
            context: 'Офісний принтер знову не працює.',
            sentence: 'The printer has broken ___ again.',
            translation: 'Принтер знову зламався.',
            options: ['down', 'up', 'off', 'out'], correct: 0, tenseName: 'break down',
            explanation: 'Зламатися (про техніку, машину) → break down. Break up — розійтися (про пару).', visualHint: 'down = перестати працювати'
        },
        {
            id: 24, type: 'particle', tricky: false, category: 'turn up',
            context: 'Колега на дзвінку говорить дуже тихо.',
            sentence: 'Could you turn the volume ___? I can barely hear you.',
            translation: 'Можеш зробити гучніше? Я тебе ледве чую.',
            options: ['up', 'down', 'off', 'out'], correct: 0, tenseName: 'turn up',
            explanation: 'Збільшити гучність → turn up. Turn down — тихіше, turn off — вимкнути.', visualHint: 'up = більше 🔊'
        }
    ];

    // -------------------------------------------------------------
    // 4. WRITE IT YOURSELF: recall the phrasal verb from its meaning
    // -------------------------------------------------------------
    const WRITE_TASKS = [
        {
            id: 'w1', category: 'set up', context: 'Отримав новий робочий ноутбук.',
            sentence: 'I need to ___ my new laptop today.', verb: 'set — налаштувати',
            translation: 'Мені треба сьогодні налаштувати новий ноутбук.',
            answers: ['set up'], hint: 'Підготувати до роботи — up.',
            explanation: 'Налаштувати → set up.'
        },
        {
            id: 'w2', category: 'figure out', context: 'Після двох годин дебагу ти нарешті знайшов причину.',
            sentence: 'I finally ___ how to fix the flaky test!', verb: 'figure — розібрався',
            translation: 'Я нарешті розібрався, як полагодити нестабільний тест!',
            answers: ['figured out'], hint: 'Минулий час + частка «знайти відповідь».',
            explanation: 'Розібрався сам → figured out.'
        },
        {
            id: 'w3', category: 'run out of', context: 'Пишеш у сімейний чат.',
            sentence: 'We\'ve ___ milk — can you buy some?', verb: 'run — закінчилося',
            translation: 'У нас закінчилося молоко — купиш?',
            answers: ['run out of'], hint: 'Present Perfect: have + run (V3 = run) + …',
            explanation: 'Запас вичерпано → have run out of.'
        },
        {
            id: 'w4', category: 'call off', context: 'Розповідаєш, чому вчора не було зустрічі.',
            sentence: 'The client ___ the meeting an hour before it started.', verb: 'call — скасував',
            translation: 'Клієнт скасував зустріч за годину до початку.',
            answers: ['called off'], hint: 'Скасувати — off.',
            explanation: 'Скасував → called off.'
        },
        {
            id: 'w5', category: 'get back to', context: 'Відповідаєш на питання клієнта, якого ще не знаєш.',
            sentence: 'I\'ll ___ you tomorrow with the answer.', verb: 'get — відпишу пізніше',
            translation: 'Я відпишу вам завтра з відповіддю.',
            answers: ['get back to'], hint: 'Повернутися + до кого.',
            explanation: 'Відповісти пізніше → get back to you.'
        },
        {
            id: 'w6', category: 'look into', context: 'Просиш колегу розібратися з багом.',
            sentence: 'Can you ___ this issue? It only happens on Safari.', verb: 'look — розібратися',
            translation: 'Можеш розібратися з цією проблемою? Вона буває тільки в Safari.',
            answers: ['look into'], hint: 'Зазирнути всередину проблеми.',
            explanation: 'Розібратися → look into.'
        },
        {
            id: 'w7', category: 'give up', context: 'Підтримуєш друга перед складним іспитом.',
            sentence: 'Don\'t ___ — you\'re so close!', verb: 'give — здаватися',
            translation: 'Не здавайся — ти так близько!',
            answers: ['give up'], hint: 'give + частка.',
            explanation: 'Здаватися → give up.'
        },
        {
            id: 'w8', category: 'come up with', context: 'Захоплюєшся ідеєю на брейнштормі.',
            sentence: 'Who ___ this idea? It\'s brilliant!', verb: 'come — вигадав',
            translation: 'Хто придумав цю ідею? Вона геніальна!',
            answers: ['came up with'], hint: 'Три слова, минулий час: came …',
            explanation: 'Придумав → came up with.'
        },
        {
            id: 'w9', category: 'run into', context: 'Розповідаєш про несподівану зустріч.',
            sentence: 'I ___ my old classmate in the supermarket yesterday.', verb: 'run — випадково зустрів',
            translation: 'Учора я випадково зустрів однокласника в супермаркеті.',
            answers: ['ran into', 'bumped into'], hint: 'Минулий час від run + частка «врізатися».',
            explanation: 'Випадково зустрів → ran into (або bumped into).'
        },
        {
            id: 'w10', category: 'turn down', context: 'Розповідаєш про рішення подруги.',
            sentence: 'She ___ the job offer because of the long commute.', verb: 'turn — відхилила',
            translation: 'Вона відмовилася від пропозиції роботи через довгу дорогу.',
            answers: ['turned down'], hint: 'Відхилити пропозицію — не off!',
            explanation: 'Відхилила → turned down.'
        },
        {
            id: 'w11', category: 'put off + V-ing', context: 'Друг знову переносить візит до стоматолога.',
            sentence: 'Stop ___ your dentist appointment!', verb: 'put — відкладати',
            translation: 'Перестань відкладати візит до стоматолога!',
            answers: ['putting off'], hint: 'Після stop — V-ing.',
            explanation: 'Stop + V-ing → stop putting off.'
        },
        {
            id: 'w12', category: 'Займенник усередині', context: 'Просиш колегу налаштувати новий монітор.',
            sentence: 'This is the new monitor. Could you ___ for me?', verb: 'set / it — налаштувати',
            translation: 'Це новий монітор. Можеш налаштувати його для мене?',
            answers: ['set it up'], hint: 'Займенник — між дієсловом і часткою.',
            explanation: 'set + it + up (не set up it).'
        },
        {
            id: 'w13', category: 'carry on', context: 'Перериваєш демо, щоб перевірити логи.',
            sentence: 'Please ___ while I check the logs.', verb: 'carry — продовжуйте',
            translation: 'Продовжуйте, будь ласка, поки я перевірю логи.',
            answers: ['carry on', 'go on'], hint: 'Продовжувати — on.',
            explanation: 'Продовжуйте → carry on (або go on).'
        },
        {
            id: 'w14', category: 'go over', context: 'Перед дзвінком з клієнтом.',
            sentence: 'Let\'s ___ the main points once more before the call.', verb: 'go — переглянути',
            translation: 'Давай ще раз пройдемося по головних пунктах перед дзвінком.',
            answers: ['go over'], hint: 'Пройтися «зверху».',
            explanation: 'Переглянути → go over.'
        },
        {
            id: 'w15', category: 'catch up', context: 'Пишеш давньому другові.',
            sentence: 'We haven\'t talked in ages — let\'s ___ soon!', verb: 'catch — поспілкуватися',
            translation: 'Ми сто років не говорили — давай скоро поспілкуємося!',
            answers: ['catch up'], hint: 'Наздогнати новини.',
            explanation: 'Поспілкуватися після перерви → catch up.'
        },
        {
            id: 'w16', category: 'point out', context: 'Дякуєш рев\'юверу за знайдену помилку.',
            sentence: 'Thanks for ___ the mistake!', verb: 'point — звернути увагу',
            translation: 'Дякую, що звернув увагу на помилку!',
            answers: ['pointing out'], hint: 'Після for — V-ing.',
            explanation: 'Thanks for + V-ing → pointing out.'
        }
    ];

    EP.registerTopic({
        id: 'phrasal-verbs',
        title: 'Phrasal Verbs',
        brand: { main: 'Phrasal', accent: 'Verbs' },
        subtitle: 'Фразові дієслова для роботи й життя: логіка часток',
        footerTip: 'Порада: шукай логіку частки — <b>up</b> до кінця, <b>out</b> знайти / вичерпати, <b>off</b> зупинити. І займенник — <b>всередину</b>: set <b>it</b> up.',
        modules: ['overview', 'versus', 'trainer', 'write'],

        overview: {
            tabLabel: '🧭 Карта',
            intro: {
                label: '💡 Частка — не випадкова: у неї є своє значення',
                html: [
                    'Фразове дієслово = дієслово + частка (<i>set + up</i>), і разом вони означають щось нове.',
                    'Носії мови вживають їх постійно — у розмові вони звучать природніше, ніж «книжні» синоніми (<i>find out</i> замість <i>discover</i>, <i>put off</i> замість <i>postpone</i>).',
                    particlesHtml
                ]
            },
            columns: [
                { id: 'up', label: 'UP', hint: 'Підготувати, до кінця, з\'явитися', tone: 'emerald' },
                { id: 'out', label: 'OUT', hint: 'Знайти, зрозуміти, вичерпати', tone: 'violet' },
                { id: 'off_on', label: 'OFF / ON / DOWN', hint: 'Зупинити, відкласти, продовжити', tone: 'sky' },
                { id: 'other', label: 'INTO / BACK / OVER', hint: 'Розібратися, відповісти, переглянути', tone: 'amber' }
            ],
            items: ITEMS
        },

        versus: {
            tabLabel: '⚔️ Битва',
            title: '⚔️ Битва фразових: схожі, але різні',
            description: 'Обери пару і подивись, як одна частка змінює весь зміст.',
            pairs: VERSUS_PAIRS
        },

        trainer: {
            tabLabel: '🎯 Тренажер',
            filters: [
                { id: 'particle', label: 'Обери частку', match: { type: 'particle' } },
                { id: 'meaning', label: 'Обери за змістом', match: { type: 'meaning' } },
                { id: 'grammar', label: 'Порядок слів і форма', match: { type: 'grammar' } },
                { id: 'tricky', label: '🔥 Складні випадки', match: { tricky: true } }
            ],
            questions: QUESTIONS_DB
        },

        write: {
            tabLabel: '✍️ Написати',
            intro: {
                label: '✍️ Згадай фразове дієслово сам',
                html: [
                    'У дужках — дієслово і значення українською. Впиши фразове дієслово в правильній формі (час, -ing, порядок слів).',
                    'Наприклад: <i>(set — налаштувати)</i> → <b>set up</b>; <i>(set / it)</i> → <b>set it up</b>.'
                ]
            },
            tasks: WRITE_TASKS
        }
    });
})();
