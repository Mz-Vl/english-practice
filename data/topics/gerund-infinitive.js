/**
 * Topic: Gerund & Infinitive (doing vs to do vs bare do).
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

    const f = text => `<span class="${HL}">${text}</span>`;
    const L = text => `<mark class="${MARK_LEFT}">${text}</mark>`;
    const R = text => `<mark class="${MARK_RIGHT}">${text}</mark>`;

    // Quick decision checklist shown in the overview intro.
    const STEP = 'flex-1 min-w-[9rem] p-2.5 rounded-xl text-xs';
    const rulesHtml = `
        <div class="mt-3 flex flex-wrap gap-1.5" data-testid="gi-rules">
            <div class="${STEP} bg-emerald-100 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-100"><b>після прийменника → -ing</b><br>good at testing, instead of waiting</div>
            <div class="${STEP} bg-violet-100 text-violet-900 dark:bg-violet-900/50 dark:text-violet-100"><b>мета «щоб» → to</b><br>I called to ask</div>
            <div class="${STEP} bg-sky-100 text-sky-900 dark:bg-sky-900/50 dark:text-sky-100"><b>stop / remember / try</b><br>-ing і to — різний зміст</div>
            <div class="${STEP} bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-100"><b>make / let / модальні → без to</b><br>let me check, you should go</div>
        </div>
        <p class="mt-2 text-xs text-slate-500 dark:text-slate-400">Для решти дієслів форму просто запам'ятовують: enjoy <b>doing</b>, decide <b>to do</b>.</p>`;

    // Memory pictures (rendered by assets/js/core/visuals.js).
    const tl = (title, marks, caption) => ({ type: 'timeline', title, marks, caption });
    const tr = (title, fromLabel, from, toLabel, to, caption) => ({ type: 'transform', title, fromLabel, from, toLabel, to, caption });
    /** A word of a transform: same `k` in both sentences = the same word moving. */
    const T = (t, k, hl) => ({ t, k: k || t, hl: !!hl });
    const at = (scale, active, caption) => Object.assign({}, scale, { active }, caption ? { caption } : {});

    const DIRECTION = tl('to дивиться вперед, -ing — на саму дію', [
        { kind: 'arrow', from: 50, to: 92, label: 'want / plan / decide TO do — ще попереду', tone: 'violet' },
        { kind: 'span', from: 30, to: 62, label: 'enjoy / finish / avoid DOING — сама дія', tone: 'emerald' },
        { kind: 'point', at: 18, label: 'remember DOING — спогад', tone: 'sky' }
    ], 'Не правило для всіх дієслів, але гарна підказка, коли сумніваєшся.');
    const STOP_TL = tl('Кинув чи зупинився, щоб…', [
        { kind: 'span', from: 4, to: 42, label: 'drinking coffee → stop drinking: більше не п\'ю', tone: 'rose' },
        { kind: 'arrow', from: 52, to: 82, label: 'stop to drink: перерва заради нової дії', tone: 'emerald' }
    ]);
    const REMEMBER_TL = tl('Спогад чи завдання?', [
        { kind: 'point', at: 20, label: 'remember merging — це вже було', tone: 'sky' },
        { kind: 'arrow', from: 50, to: 80, label: 'remember to merge — ще треба зробити', tone: 'violet' }
    ], '-ing дивиться назад, to — вперед. Так само forget.');
    const USED_TO_TL = tl('Колись чи вже звик?', [
        { kind: 'dots', from: 4, to: 38, label: 'I used to test manually — колись, уже ні', tone: 'amber' },
        { kind: 'span', from: 40, to: 100, label: "I'm used to working remotely — звичне зараз", tone: 'emerald' }
    ]);

    // -------------------------------------------------------------
    // 1. OVERVIEW
    // -------------------------------------------------------------
    const ITEMS = [
        // ---------- -ing ----------
        {
            id: 'verbs_ing', column: 'ing',
            visual: tl('Сама дія', [{ kind: 'span', from: 30, to: 62, label: 'enjoy / finish / avoid testing', tone: 'emerald' }]),
            name: 'Дієслова, після яких -ing', short: 'enjoy doing',
            flow: [{ label: 'Дієслова', value: 'enjoy, finish, avoid, mind' }, { label: 'Форма', value: 'V + -ing' }],
            formula: [
                { label: 'Список', value: 'enjoy, finish, avoid, mind, suggest, consider, keep, miss, practise, deny, risk, give up' },
                { label: 'Приклад', value: 'I finished testing. · Would you mind waiting?' }
            ],
            essence: 'Після цих дієслів — тільки форма на -ing, навіть якщо українською там «робити».',
            nuance: '«Suggest to do» — типова помилка. Правильно: «I suggest postponing the release» або «I suggest (that) we postpone…».',
            markers: ['enjoy', 'finish', 'avoid', 'mind', 'suggest', 'keep'],
            scenarioTag: 'Мітинг',
            exampleEn: `I suggest ${f('postponing')} the release until Monday.`,
            exampleUa: 'Пропоную перенести реліз на понеділок.',
            exampleWhy: 'suggest + -ing.'
        },
        {
            id: 'prep_ing', column: 'ing',
            name: 'Після прийменника', short: 'good at testing',
            flow: [{ label: 'Що перед', value: 'in, at, of, about, without…' }, { label: 'Форма', value: '-ing' }],
            formula: [
                { label: 'Форма', value: 'interested in learning · good at finding bugs · tired of waiting' },
                { label: 'Зв\'язки', value: 'before / after / without / instead of + -ing' }
            ],
            essence: 'Після будь-якого прийменника дієслово стоїть у формі -ing.',
            nuance: '«Before to start» — калька з «перед тим, як почати». Правильно: «before starting». «Without saying a word» — «не сказавши ні слова».',
            markers: ['before', 'after', 'without', 'instead of', 'interested in'],
            scenarioTag: 'Співбесіда',
            exampleEn: `I'm really good at ${f('finding')} edge cases.`,
            exampleUa: 'Я справді добре вмію знаходити крайні випадки.',
            exampleWhy: 'at — прийменник → -ing.'
        },
        {
            id: 'to_ing_trap', column: 'ing',
            name: 'Пастка: to — це прийменник', short: 'look forward to hearing',
            flow: [{ label: 'Вирази', value: 'look forward to, be used to' }, { label: 'Форма', value: 'to + -ing' }],
            formula: [
                { label: 'Вирази', value: 'look forward to, be / get used to, object to, when it comes to, in addition to' },
                { label: 'Приклад', value: 'I look forward to hearing from you.' }
            ],
            essence: 'У цих виразах to — прийменник, а не частка інфінітива, тому далі -ing.',
            nuance: 'Перевірка: чи можна поставити іменник? «I look forward to the meeting» — так. Отже, і «to meeting». Класичний кінець ділового листа: «I look forward to hearing from you».',
            markers: ['look forward to', 'be used to', 'get used to', 'when it comes to'],
            scenarioTag: 'Діловий лист',
            exampleEn: `Thank you for your time. I look forward to ${f('hearing')} from you.`,
            exampleUa: 'Дякую за ваш час. Чекаю на вашу відповідь.',
            exampleWhy: 'look forward to + -ing.'
        },
        {
            id: 'subject_ing', column: 'ing',
            name: '-ing як підмет і після виразів', short: 'Testing takes time · It\'s worth trying',
            flow: [{ label: 'Роль', value: 'підмет речення' }, { label: 'Вирази', value: "it's worth, no point, can't help" }],
            formula: [
                { label: 'Підмет', value: 'Writing tests takes time. · Learning English is fun.' },
                { label: 'Вирази', value: "It's worth trying. · There's no point waiting. · I can't help laughing." }
            ],
            essence: 'Коли дія — це «тема» речення, вона стоїть на початку у формі -ing.',
            nuance: '«To test manually is boring» граматично можливо, але звучить книжно. У живій мові — «Testing manually is boring».',
            markers: ["it's worth", "there's no point", "can't help", 'go shopping'],
            scenarioTag: 'Ретро',
            exampleEn: `${f('Automating')} these checks will save us hours every week.`,
            exampleUa: 'Автоматизація цих перевірок заощадить нам години щотижня.',
            exampleWhy: 'Дія як підмет → -ing.'
        },

        // ---------- to + V ----------
        {
            id: 'verbs_to', column: 'to',
            visual: tl('Дія попереду', [{ kind: 'arrow', from: 50, to: 90, label: 'decide / plan / hope to migrate', tone: 'violet' }]),
            name: 'Дієслова, після яких to', short: 'decide to do',
            flow: [{ label: 'Дієслова', value: 'decide, plan, want, hope' }, { label: 'Форма', value: 'to + V' }],
            formula: [
                { label: 'Список', value: 'want, decide, plan, hope, expect, agree, refuse, promise, manage, afford, offer, need, learn' },
                { label: 'Приклад', value: 'We decided to rewrite the tests. · I managed to fix it.' }
            ],
            essence: 'Дієслова про рішення, наміри й очікування зазвичай тягнуть to + V — дія ще попереду.',
            nuance: 'Підказка: to «дивиться вперед» (want to, plan to, hope to), а -ing часто про саму дію чи досвід (enjoy doing).',
            markers: ['want to', 'decide to', 'plan to', 'manage to', 'refuse to'],
            scenarioTag: 'Команда',
            exampleEn: `We finally decided ${f('to migrate')} to Playwright.`,
            exampleUa: 'Ми нарешті вирішили перейти на Playwright.',
            exampleWhy: 'decide + to.'
        },
        {
            id: 'purpose_to', column: 'to',
            name: 'Мета: «щоб»', short: 'I called to ask',
            flow: [{ label: 'Питання', value: 'навіщо?' }, { label: 'Форма', value: 'to + V' }],
            formula: [
                { label: 'Форма', value: 'I called to ask about the release.' },
                { label: 'Формально', value: 'in order to / so as to + V' }
            ],
            essence: 'Щоб сказати, навіщо щось робиш, — просто to + V.',
            nuance: '«For to ask» і «for asking» тут неправильні. «For + -ing» — про призначення речі: «a tool for testing APIs».',
            markers: ['to', 'in order to', 'so as not to'],
            scenarioTag: 'Дзвінок',
            exampleEn: `I'm writing ${f('to ask')} about the status of my ticket.`,
            exampleUa: 'Пишу, щоб запитати про статус мого тікета.',
            exampleWhy: 'Мета («щоб») → to.'
        },
        {
            id: 'adj_to', column: 'to',
            name: 'Прикметник + to', short: 'easy to use',
            flow: [{ label: 'Що перед', value: 'прикметник' }, { label: 'Форма', value: 'to + V' }],
            formula: [
                { label: 'Форма', value: "The app is easy to use. · It's hard to say. · I'm happy to help." },
                { label: 'too / enough', value: "It's too late to change it. · He's old enough to decide." }
            ],
            essence: 'Після більшості прикметників і після too / enough — to + V.',
            nuance: '«I\'m happy to help» — дуже природна відповідь на прохання. «Nice to meet you» — теж ця модель.',
            markers: ['easy to', 'hard to', 'happy to', 'too … to', 'enough to'],
            scenarioTag: 'UX-ревʼю',
            exampleEn: `The new dashboard is much easier ${f('to read')}.`,
            exampleUa: 'Новий дашборд читати набагато легше.',
            exampleWhy: 'Прикметник + to.'
        },
        {
            id: 'object_to', column: 'to',
            name: 'Хтось + to', short: 'want you to check',
            flow: [{ label: 'Дієслова', value: 'want, ask, tell, expect' }, { label: 'Форма', value: 'V + хтось + to + V' }],
            formula: [
                { label: 'Форма', value: 'I want you to check it. · She asked me to review the PR.' },
                { label: 'Заперечення', value: 'He told me not to deploy on Friday.' }
            ],
            essence: 'Коли хочеш, щоб дію зробив хтось інший: дієслово + людина + to.',
            nuance: '«I want that you check» — калька з «хочу, щоб ти». Правильно: «I want you to check». Заперечення — not to.',
            markers: ['want sb to', 'ask sb to', 'tell sb to', 'expect sb to'],
            scenarioTag: 'Код-ревʼю',
            exampleEn: `Could you ask Andrii ${f('to review')} my pull request?`,
            exampleUa: 'Можеш попросити Андрія переглянути мій пул-реквест?',
            exampleWhy: 'ask + людина + to.'
        },

        // ---------- meaning changes ----------
        {
            id: 'stop_change', column: 'meaning',
            visual: STOP_TL,
            name: 'stop doing / stop to do', short: 'stop smoking vs stop to smoke',
            flow: [{ label: 'stop doing', value: 'кинути' }, { label: 'stop to do', value: 'зупинитися, щоб' }],
            formula: [
                { label: 'stop doing', value: 'I stopped drinking coffee. — більше не п\'ю' },
                { label: 'stop to do', value: 'I stopped to drink coffee. — зупинився, щоб випити' }
            ],
            essence: 'Stop + -ing — припинити дію. Stop + to — перервати щось інше, щоб зробити цю дію.',
            nuance: '«Stop to do» = stop + мета (див. «Мета: щоб»). Тому значення й таке різне.',
            markers: ['stop doing', 'stop to do'],
            scenarioTag: 'Здоровʼя',
            exampleEn: `I ${f('stopped checking')} Slack after 7 pm, and I sleep much better now.`,
            exampleUa: 'Я перестав перевіряти Slack після 19:00, і тепер сплю набагато краще.',
            exampleWhy: 'Припинив звичку → stop + -ing.'
        },
        {
            id: 'remember_forget', column: 'meaning',
            visual: REMEMBER_TL,
            name: 'remember / forget', short: 'remember doing vs remember to do',
            flow: [{ label: '+ -ing', value: 'спогад про минуле' }, { label: '+ to', value: 'не забути зробити' }],
            formula: [
                { label: '+ to', value: 'Remember to lock the door. · I forgot to send the report.' },
                { label: '+ -ing', value: "I remember locking the door. · I'll never forget meeting her." }
            ],
            essence: 'Remember / forget + to — про дію, яку треба зробити. + -ing — про спогад про те, що вже сталося.',
            nuance: 'Порядок у часі: to — спершу пам\'ятаєш, потім робиш. -ing — спершу зробив, потім пам\'ятаєш.',
            markers: ['remember to', 'forget to', 'remember doing', "I'll never forget"],
            scenarioTag: 'Чекліст',
            exampleEn: `Please ${f('remember to update')} the test data before the demo.`,
            exampleUa: 'Будь ласка, не забудь оновити тестові дані перед демо.',
            exampleWhy: 'Дію ще треба зробити → remember to.'
        },
        {
            id: 'try_change', column: 'meaning',
            name: 'try doing / try to do', short: 'try restarting vs try to fix',
            flow: [{ label: 'try doing', value: 'спробувати як варіант' }, { label: 'try to do', value: 'намагатися' }],
            formula: [
                { label: 'try doing', value: 'Try clearing the cache. — як експеримент' },
                { label: 'try to do', value: 'I tried to reproduce it, but couldn\'t. — докладав зусиль' }
            ],
            essence: 'Try + -ing — спробувати спосіб і подивитися, чи допоможе. Try + to — докладати зусиль, бо це важко.',
            nuance: 'У порадах на підтримці майже завжди -ing: «Try restarting the app». А «I\'m trying to focus» — намагаюся.',
            markers: ['try doing', 'try to do', 'Have you tried…?'],
            scenarioTag: 'Підтримка',
            exampleEn: `If the page is blank, try ${f('clearing')} the browser cache.`,
            exampleUa: 'Якщо сторінка порожня, спробуй очистити кеш браузера.',
            exampleWhy: 'Варіант-експеримент → try + -ing.'
        },
        {
            id: 'both_same', column: 'meaning',
            name: 'Можна і так, і так', short: 'start doing = start to do',
            flow: [{ label: 'Дієслова', value: 'start, begin, like, love, hate, prefer' }, { label: 'Зміст', value: 'майже той самий' }],
            formula: [
                { label: 'Обидва', value: 'It started raining. = It started to rain.' },
                { label: 'Але', value: "would like / would love → тільки to: I'd like to join." }
            ],
            essence: 'Після start, begin, like, love, hate, prefer підходять обидві форми без великої різниці.',
            nuance: 'Пастка: «I\'d like going» — помилка. Would like / would love / would prefer — завжди + to.',
            markers: ['start', 'begin', 'like', 'love', "I'd like to"],
            scenarioTag: 'Small talk',
            exampleEn: `I ${f('started learning')} English seriously last year.`,
            exampleUa: 'Я серйозно почав вчити англійську торік.',
            exampleWhy: 'start + -ing (можна й start to learn).'
        },

        // ---------- bare infinitive ----------
        {
            id: 'make_let', column: 'bare',
            name: 'make / let + V', short: 'let me check',
            flow: [{ label: 'Дієслова', value: 'make, let, help' }, { label: 'Форма', value: 'хтось + V без to' }],
            formula: [
                { label: 'Форма', value: 'Let me check. · They made us rewrite it. · Help me (to) fix it.' },
                { label: 'Пасив', value: 'We were made to rewrite it. — у пасиві to повертається' }
            ],
            essence: 'Після make (змусити) і let (дозволити) дієслово без to. Після help — і так, і так.',
            nuance: '«Let me to check» — дуже часта помилка. Allow, на відміну від let, вимагає to: «allow me to check».',
            markers: ['let me', 'make sb do', 'help sb (to) do'],
            scenarioTag: 'Дзвінок',
            exampleEn: `Good question — ${f('let me check')} and get back to you.`,
            exampleUa: 'Гарне питання — дай я перевірю й повернуся до тебе.',
            exampleWhy: 'let + V без to.'
        },
        {
            id: 'modals_bare', column: 'bare',
            name: 'Модальні, had better, would rather', short: 'should go · had better ask',
            flow: [{ label: 'Що перед', value: 'can, must, should, had better' }, { label: 'Форма', value: 'V без to' }],
            formula: [
                { label: 'Модальні', value: 'You should ask. · We must fix it. · Can you help?' },
                { label: 'Вирази', value: "You'd better hurry. · I'd rather stay home." }
            ],
            essence: 'Після модальних дієслів, had better і would rather — завжди голе дієслово.',
            nuance: 'Пам\'ятай винятки з to: ought to, have to, need to, be able to. «You must to go» — помилка.',
            markers: ["you'd better", "I'd rather", 'should', 'must'],
            scenarioTag: 'Порада',
            exampleEn: `You${f("'d better ask")} the PM before changing the scope.`,
            exampleUa: 'Тобі краще запитати PM, перш ніж змінювати обсяг робіт.',
            exampleWhy: 'had better + V без to.'
        },
        {
            id: 'see_hear', column: 'bare',
            name: 'see / hear + V чи -ing', short: 'I saw him leave / leaving',
            flow: [{ label: '+ V', value: 'бачив усю дію' }, { label: '+ -ing', value: 'бачив частину процесу' }],
            formula: [
                { label: '+ V', value: 'I saw the test fail. — бачив від початку до кінця' },
                { label: '+ -ing', value: 'I heard someone talking outside. — чув шматок' }
            ],
            essence: 'Після see, hear, watch, notice: V — уся дія від початку до кінця, -ing — дія в процесі.',
            nuance: 'Обидва варіанти правильні, різниця тонка. Якщо сумніваєшся — -ing звучить природно майже завжди.',
            markers: ['see sb do', 'hear sb doing', 'watch', 'notice'],
            scenarioTag: 'Демо',
            exampleEn: `I literally ${f('saw')} the test ${f('fail')} on the second click.`,
            exampleUa: 'Я буквально бачив, як тест упав на другому кліку.',
            exampleWhy: 'Уся дія повністю → see + V.'
        }
    ];

    // -------------------------------------------------------------
    // 2. VERSUS PAIRS
    // -------------------------------------------------------------
    const VERSUS_PAIRS = [
        {
            id: 'stop_doing_vs_to_do',
            visual: STOP_TL,
            title: 'stop doing vs stop to do',
            subtitle: 'Кинути чи зупинитися, щоб…',
            leftName: 'stop doing', leftTag: 'Більше не роблю',
            leftRule: 'Дія припиняється.',
            leftExample: `I ${L('stopped eating')} sugar last month.`,
            leftUa: 'Минулого місяця я перестав їсти цукор.',
            rightName: 'stop to do', rightTag: 'Перервався, щоб',
            rightRule: 'Зупиняєш щось інше заради цієї дії.',
            rightExample: `On the way home I ${R('stopped to buy')} some bread.`,
            rightUa: 'Дорогою додому я зупинився, щоб купити хліба.',
            lifehack: 'stop to = stop + «щоб». Якщо в українській є «щоб» — to.'
        },
        {
            id: 'remember_doing_vs_to_do',
            visual: REMEMBER_TL,
            title: 'remember doing vs remember to do',
            subtitle: 'Спогад чи нагадування?',
            leftName: 'remember doing', leftTag: 'Спогад',
            leftRule: 'Дія вже була, і ти її пам\'ятаєш.',
            leftExample: `I ${L('remember merging')} that PR — it was green.`,
            leftUa: 'Я пам\'ятаю, як мерджив той PR — він був зелений.',
            rightName: 'remember to do', rightTag: 'Не забути',
            rightRule: 'Дію ще треба зробити.',
            rightExample: `${R('Remember to merge')} the PR before the code freeze.`,
            rightUa: 'Не забудь змерджити PR до code freeze.',
            lifehack: '-ing дивиться назад (спогад), to — вперед (завдання). Так само з forget.'
        },
        {
            id: 'try_doing_vs_to_do',
            title: 'try doing vs try to do',
            subtitle: 'Експеримент чи зусилля?',
            leftName: 'try doing', leftTag: 'Варіант',
            leftRule: 'Пробуєш спосіб — раптом допоможе.',
            leftExample: `${L('Try turning')} it off and on again.`,
            leftUa: 'Спробуй вимкнути й увімкнути ще раз.',
            rightName: 'try to do', rightTag: 'Намагатися',
            rightRule: 'Докладаєш зусиль, бо це важко.',
            rightExample: `I ${R('tried to reproduce')} the bug, but couldn't.`,
            rightUa: 'Я намагався відтворити баг, але не вдалося.',
            lifehack: 'Порада «а спробуй…» → -ing. «Я намагався» → to.'
        },
        {
            id: 'used_to_vs_be_used_to',
            visual: USED_TO_TL,
            title: 'used to do vs be used to doing',
            subtitle: 'Колись робив чи звик?',
            leftName: 'used to do', leftTag: 'Колись, але вже ні',
            leftRule: 'Звичка в минулому, якої вже немає.',
            leftExample: `I ${L('used to test')} everything manually.`,
            leftUa: 'Колись я тестував усе вручну.',
            rightName: 'be / get used to doing', rightTag: 'Звик / звикаю',
            rightRule: 'Щось уже звичне. Тут to — прийменник.',
            rightExample: `I'm ${R('used to working')} with remote teams.`,
            rightUa: 'Я звик працювати з віддаленими командами.',
            lifehack: 'Є am / is / get перед used to → далі -ing. Немає → далі просте дієслово.'
        },
        {
            id: 'purpose_vs_for_ing',
            title: 'to do vs for doing',
            subtitle: 'Навіщо людина чи для чого річ?',
            leftName: 'to + V', leftTag: 'Мета людини',
            leftRule: 'Навіщо хтось щось робить.',
            leftExample: `I opened DevTools ${L('to check')} the request.`,
            leftUa: 'Я відкрив DevTools, щоб перевірити запит.',
            rightName: 'for + -ing', rightTag: 'Призначення речі',
            rightRule: 'Для чого існує інструмент чи річ.',
            rightExample: `Postman is a tool ${R('for testing')} APIs.`,
            rightUa: 'Postman — це інструмент для тестування API.',
            lifehack: 'Людина щось робить → to. Річ «для чогось» → for + -ing. «For to» не буває.'
        },
        {
            id: 'look_forward_vs_want',
            title: 'look forward to hearing vs want to hear',
            subtitle: 'Коли після to стоїть -ing',
            leftName: 'look forward to + -ing', leftTag: 'to — прийменник',
            leftRule: 'Після to можна поставити іменник → -ing.',
            leftExample: `I look forward to ${L('working')} with you.`,
            leftUa: 'З нетерпінням чекаю на нашу співпрацю.',
            rightName: 'want to + V', rightTag: 'to — частка',
            rightRule: 'Частина інфінітива → просте дієслово.',
            rightExample: `I want ${R('to work')} with you.`,
            rightUa: 'Я хочу з тобою працювати.',
            lifehack: 'Тест: «I look forward to the meeting» — іменник підходить → -ing. «I want to the meeting» — ні → V.'
        }
    ];

    // -------------------------------------------------------------
    // 3. TRAINER QUESTIONS (24 REAL-LIFE SITUATIONS)
    // -------------------------------------------------------------
    const QUESTIONS_DB = [
        // ---------- -ing ----------
        {
            id: 1, type: 'ing', tricky: false, category: 'enjoy + -ing',
            context: 'Розповідаєш на співбесіді про свою роботу.',
            sentence: 'I really enjoy ___ new ways to break the app.',
            translation: 'Мені дуже подобається шукати нові способи зламати застосунок.',
            options: ['finding', 'to find', 'find', 'to finding'], correct: 0, tenseName: 'enjoy + -ing',
            explanation: 'Після enjoy — тільки -ing.', visualHint: 'enjoy → -ing'
        },
        {
            id: 2, type: 'ing', tricky: true, category: 'suggest + -ing',
            context: 'На мітингу пропонуєш перенести реліз.',
            sentence: 'I suggest ___ the release until Monday.',
            translation: 'Пропоную перенести реліз на понеділок.',
            options: ['postponing', 'to postpone', 'postpone', 'for postponing'], correct: 0, tenseName: 'suggest + -ing',
            explanation: '«Suggest to do» — типова помилка. Після suggest — -ing.', visualHint: 'suggest → -ing'
        },
        {
            id: 3, type: 'ing', tricky: false, category: 'mind + -ing',
            context: 'Просиш колегу трохи почекати перед дзвінком.',
            sentence: 'Would you mind ___ a couple of minutes?',
            translation: 'Не заперечуєш почекати кілька хвилин?',
            options: ['waiting', 'to wait', 'wait', 'to waiting'], correct: 0, tenseName: 'mind + -ing',
            explanation: 'Would you mind + -ing — ввічливе прохання.', visualHint: 'mind → -ing'
        },
        {
            id: 4, type: 'ing', tricky: true, category: 'Прийменник + -ing',
            context: 'Даєш пораду новачку в команді.',
            sentence: 'Always read the logs before ___ a bug report.',
            translation: 'Завжди читай логи, перш ніж створювати баг-репорт.',
            options: ['creating', 'to create', 'create', 'you to create'], correct: 0, tenseName: 'before + -ing',
            explanation: 'Before — прийменник → -ing.', visualHint: 'before → -ing'
        },
        {
            id: 5, type: 'ing', tricky: true, category: 'look forward to + -ing',
            context: 'Закінчуєш лист рекрутеру після співбесіди.',
            sentence: 'Thank you for your time. I look forward to ___ from you.',
            translation: 'Дякую за ваш час. Чекаю на вашу відповідь.',
            options: ['hearing', 'hear', 'be hearing', 'have heard'], correct: 0, tenseName: 'look forward to + -ing',
            explanation: 'У look forward to — to є прийменником → -ing.', visualHint: 'look forward to → -ing'
        },
        {
            id: 6, type: 'ing', tricky: false, category: "it's worth + -ing",
            context: 'Колега сумнівається, чи вчити Playwright.',
            sentence: 'It\'s definitely worth ___ — it saves a lot of time.',
            translation: 'Це точно варто вивчити — це економить купу часу.',
            options: ['learning', 'to learn', 'learn', 'learned'], correct: 0, tenseName: "it's worth + -ing",
            explanation: 'It\'s worth + -ing.', visualHint: 'worth → -ing'
        },

        // ---------- to + V ----------
        {
            id: 7, type: 'to', tricky: false, category: 'decide + to',
            context: 'Розповідаєш другу про зміни в команді.',
            sentence: 'We\'ve decided ___ all our UI tests.',
            translation: 'Ми вирішили автоматизувати всі наші UI-тести.',
            options: ['to automate', 'automating', 'automate', 'for automating'], correct: 0, tenseName: 'decide + to',
            explanation: 'Після decide — to + V.', visualHint: 'decide → to'
        },
        {
            id: 8, type: 'to', tricky: false, category: 'Мета: to',
            context: 'Пояснюєш, навіщо пишеш у підтримку.',
            sentence: 'I\'m writing ___ about my order.',
            translation: 'Пишу, щоб запитати про своє замовлення.',
            options: ['to ask', 'for asking', 'for to ask', 'asking for'], correct: 0, tenseName: 'to (мета)',
            explanation: 'Мета («щоб») → to + V. «For to» не буває.', visualHint: 'щоб → to'
        },
        {
            id: 9, type: 'to', tricky: true, category: 'хтось + to',
            context: 'Просиш тімліда призначити рев\'юера.',
            sentence: 'I\'d like Oksana ___ my pull request.',
            translation: 'Я хотів би, щоб Оксана переглянула мій пул-реквест.',
            options: ['to review', 'review', 'reviewing', 'that she reviews'], correct: 0, tenseName: 'would like sb to',
            explanation: 'Would like + людина + to. Не «that she reviews».', visualHint: 'want / would like sb → to'
        },
        {
            id: 10, type: 'to', tricky: false, category: 'Прикметник + to',
            context: 'Хвалиш новий інтерфейс на демо.',
            sentence: 'The new settings page is really easy ___.',
            translation: 'Нову сторінку налаштувань дуже легко використовувати.',
            options: ['to use', 'using', 'use', 'for use it'], correct: 0, tenseName: 'adjective + to',
            explanation: 'Прикметник + to + V.', visualHint: 'easy → to'
        },
        {
            id: 11, type: 'to', tricky: true, category: 'manage + to',
            context: 'Баг довго не відтворювався, але вийшло.',
            sentence: 'After two hours I finally managed ___ it.',
            translation: 'Через дві години я нарешті зумів його відтворити.',
            options: ['to reproduce', 'reproducing', 'reproduce', 'for reproducing'], correct: 0, tenseName: 'manage + to',
            explanation: 'Manage to = зуміти. Після manage — to.', visualHint: 'manage → to'
        },
        {
            id: 12, type: 'to', tricky: true, category: 'would like + to',
            context: 'На конференції підходиш до спікера.',
            sentence: 'I\'d love ___ more about your testing strategy.',
            translation: 'Я б дуже хотів дізнатися більше про вашу стратегію тестування.',
            options: ['to hear', 'hearing', 'hear', 'to hearing'], correct: 0, tenseName: "I'd love to",
            explanation: 'Would like / would love — завжди + to.', visualHint: "I'd love → to"
        },

        // ---------- meaning changes ----------
        {
            id: 13, type: 'meaning', tricky: true, category: 'stop + -ing',
            context: 'Розповідаєш, як покращив сон.',
            sentence: 'I stopped ___ my phone in bed, and now I sleep better.',
            translation: 'Я перестав користуватися телефоном у ліжку, і тепер сплю краще.',
            options: ['using', 'to use', 'use', 'to using'], correct: 0, tenseName: 'stop doing',
            explanation: 'Припинив звичку → stop + -ing.', visualHint: 'кинув → stop doing'
        },
        {
            id: 14, type: 'meaning', tricky: true, category: 'stop + to',
            context: 'Пояснюєш, чому запізнився на зустріч.',
            sentence: 'Sorry I\'m late — I stopped ___ some coffee for everyone.',
            translation: 'Вибачте за запізнення — я зупинився, щоб купити всім кави.',
            options: ['to buy', 'buying', 'buy', 'for buying'], correct: 0, tenseName: 'stop to do',
            explanation: 'Зупинився, щоб… → stop + to.', visualHint: 'щоб → stop to'
        },
        {
            id: 15, type: 'meaning', tricky: false, category: 'remember + to',
            context: 'Нагадуєш колезі в кінці дня.',
            sentence: 'Remember ___ the test environment before you leave.',
            translation: 'Не забудь вимкнути тестове середовище перед тим, як підеш.',
            options: ['to shut down', 'shutting down', 'shut down', 'to shutting down'], correct: 0, tenseName: 'remember to do',
            explanation: 'Дію ще треба зробити → remember to.', visualHint: 'завдання → to'
        },
        {
            id: 16, type: 'meaning', tricky: true, category: 'remember + -ing',
            context: 'Сперечаєтеся, хто змінив конфіг.',
            sentence: 'I definitely remember ___ that file — it was on Tuesday.',
            translation: 'Я точно пам\'ятаю, як змінював той файл — це було у вівторок.',
            options: ['changing', 'to change', 'change', 'to changing'], correct: 0, tenseName: 'remember doing',
            explanation: 'Спогад про вже зроблене → remember + -ing.', visualHint: 'спогад → -ing'
        },
        {
            id: 17, type: 'meaning', tricky: true, category: 'try + -ing',
            context: 'Користувач скаржиться, що сторінка не відкривається.',
            sentence: 'Have you tried ___ the cache?',
            translation: 'Ви пробували очистити кеш?',
            options: ['clearing', 'to clear', 'clear', 'for clearing'], correct: 0, tenseName: 'try doing',
            explanation: 'Порада-експеримент → try + -ing.', visualHint: 'а спробуй… → -ing'
        },
        {
            id: 18, type: 'meaning', tricky: false, category: 'try + to',
            context: 'Сусіди шумлять, а в тебе важливий дзвінок.',
            sentence: 'I\'m trying ___, but it\'s really noisy here.',
            translation: 'Я намагаюся зосередитися, але тут дуже шумно.',
            options: ['to focus', 'focusing', 'focus', 'for focus'], correct: 0, tenseName: 'try to do',
            explanation: 'Намагаюся (зусилля) → try + to.', visualHint: 'намагаюся → to'
        },

        // ---------- bare infinitive ----------
        {
            id: 19, type: 'bare', tricky: true, category: 'let + V',
            context: 'Клієнт ставить питання, на яке ти не знаєш відповіді.',
            sentence: 'Good question. Let me ___ and get back to you.',
            translation: 'Гарне питання. Дайте я перевірю й повернуся до вас.',
            options: ['check', 'to check', 'checking', 'checked'], correct: 0, tenseName: 'let + V',
            explanation: 'Після let — дієслово без to.', visualHint: 'let me + V'
        },
        {
            id: 20, type: 'bare', tricky: true, category: 'make + V',
            context: 'Скаржишся другу на старий проєкт.',
            sentence: 'They made us ___ all the tests from scratch.',
            translation: 'Вони змусили нас переписати всі тести з нуля.',
            options: ['rewrite', 'to rewrite', 'rewriting', 'rewrote'], correct: 0, tenseName: 'make + V',
            explanation: 'Make (змусити) + людина + V без to.', visualHint: 'make sb + V'
        },
        {
            id: 21, type: 'bare', tricky: false, category: 'had better',
            context: 'Колега збирається деплоїти в п\'ятницю ввечері.',
            sentence: 'You\'d better ___ the team lead first.',
            translation: 'Тобі краще спершу запитати тімліда.',
            options: ['ask', 'to ask', 'asking', 'asked'], correct: 0, tenseName: 'had better + V',
            explanation: 'Had better + V без to.', visualHint: "you'd better + V"
        },
        {
            id: 22, type: 'bare', tricky: false, category: 'would rather',
            context: 'Друзі кличуть у бар, а ти втомився.',
            sentence: 'Thanks, but I\'d rather ___ home tonight.',
            translation: 'Дякую, але сьогодні я краще залишуся вдома.',
            options: ['stay', 'to stay', 'staying', 'stayed'], correct: 0, tenseName: 'would rather + V',
            explanation: 'Would rather + V без to.', visualHint: "I'd rather + V"
        },
        {
            id: 23, type: 'bare', tricky: true, category: 'Модальні',
            context: 'Пояснюєш новачку правила команди.',
            sentence: 'You must ___ a ticket for every bug you find.',
            translation: 'Ти мусиш створювати тікет на кожен знайдений баг.',
            options: ['create', 'to create', 'creating', 'created'], correct: 0, tenseName: 'must + V',
            explanation: 'Після must — без to. «Must to» — помилка.', visualHint: 'must + V'
        },
        {
            id: 24, type: 'bare', tricky: true, category: 'used to vs be used to',
            context: 'Розповідаєш, як змінилася твоя робота.',
            sentence: 'I\'m used to ___ with remote teams now.',
            translation: 'Тепер я звик працювати з віддаленими командами.',
            options: ['working', 'work', 'worked', 'have worked'], correct: 0, tenseName: 'be used to + -ing',
            explanation: 'Be used to (звик) — to є прийменником → -ing.', visualHint: "I'm used to → -ing"
        }
    ];

    // -------------------------------------------------------------
    // 4. WRITE TASKS
    // -------------------------------------------------------------
    const WRITE_TASKS = [
        {
            id: 'w1', category: 'avoid + -ing', context: 'Порада для стабільних тестів.',
            sentence: 'Try to avoid ___ fixed timeouts in your tests.', verb: 'use',
            translation: 'Намагайся уникати фіксованих таймаутів у тестах.',
            answers: ['using'], hint: 'avoid → ?',
            explanation: 'avoid + -ing → using.'
        },
        {
            id: 'w2', category: 'finish + -ing', context: 'Звітуєш на стендапі.',
            sentence: 'I\'ve just finished ___ the payment flow.', verb: 'test',
            translation: 'Я щойно закінчив тестувати процес оплати.',
            answers: ['testing'], hint: 'finish → ?',
            explanation: 'finish + -ing → testing.'
        },
        {
            id: 'w3', category: 'Прийменник + -ing', context: 'Пишеш про себе в резюме.',
            sentence: 'I\'m interested in ___ test automation.', verb: 'learn',
            translation: 'Мене цікавить вивчення автоматизації тестування.',
            answers: ['learning'], hint: 'Після прийменника in.',
            explanation: 'in + -ing → learning.'
        },
        {
            id: 'w4', category: 'look forward to', context: 'Відповідаєш на запрошення на співбесіду.',
            sentence: 'I look forward to ___ you on Thursday.', verb: 'meet',
            translation: 'Чекаю на зустріч з вами в четвер.',
            answers: ['meeting'], hint: 'to тут — прийменник.',
            explanation: 'look forward to + -ing → meeting.'
        },
        {
            id: 'w5', category: 'decide + to', context: 'Розповідаєш про кар\'єрні плани.',
            sentence: 'Last year I decided ___ into QA automation.', verb: 'move',
            translation: 'Торік я вирішив перейти в автоматизацію тестування.',
            answers: ['to move'], hint: 'decide → ?',
            explanation: 'decide + to → to move.'
        },
        {
            id: 'w6', category: 'Мета: to', context: 'Пояснюєш, навіщо дзвониш.',
            sentence: 'I\'m calling ___ our meeting.', verb: 'confirm — «щоб»',
            translation: 'Я дзвоню, щоб підтвердити нашу зустріч.',
            answers: ['to confirm', 'in order to confirm'], hint: 'Мета.',
            explanation: 'Мета → to confirm.'
        },
        {
            id: 'w7', category: 'ask sb + to', context: 'Тімлід доручив тобі рев\'ю.',
            sentence: 'The team lead asked me ___ the new test plan.', verb: 'review',
            translation: 'Тімлід попросив мене переглянути новий тест-план.',
            answers: ['to review'], hint: 'ask + людина + ?',
            explanation: 'ask sb + to → to review.'
        },
        {
            id: 'w8', category: 'refuse + to', context: 'Скаржишся на старий ноутбук.',
            sentence: 'My laptop refused ___ after the update.', verb: 'start',
            translation: 'Мій ноутбук відмовився вмикатися після оновлення.',
            answers: ['to start'], hint: 'refuse → ?',
            explanation: 'refuse + to → to start.'
        },
        {
            id: 'w9', category: 'stop + -ing', context: 'Розповідаєш про здорові звички.',
            sentence: 'I stopped ___ coffee after 4 pm.', verb: 'drink — більше не п\'ю',
            translation: 'Я перестав пити каву після 16:00.',
            answers: ['drinking'], hint: 'Кинув звичку.',
            explanation: 'stop + -ing (припинити) → drinking.'
        },
        {
            id: 'w10', category: 'forget + to', context: 'Вибачаєшся перед командою.',
            sentence: 'Sorry, I forgot ___ the meeting notes.', verb: 'send — не зробив',
            translation: 'Вибачте, я забув надіслати нотатки зі зустрічі.',
            answers: ['to send'], hint: 'Дію не виконано.',
            explanation: 'forget + to → to send.'
        },
        {
            id: 'w11', category: 'try + -ing', context: 'Радиш користувачеві на підтримці.',
            sentence: 'If it still doesn\'t work, try ___ your browser.', verb: 'restart — як варіант',
            translation: 'Якщо все одно не працює, спробуйте перезапустити браузер.',
            answers: ['restarting'], hint: 'Експеримент.',
            explanation: 'try + -ing (а спробуй…) → restarting.'
        },
        {
            id: 'w12', category: 'remember + -ing', context: 'Згадуєш перший робочий день.',
            sentence: 'I still remember ___ so nervous on my first day.', verb: 'feel — спогад',
            translation: 'Я досі пам\'ятаю, як нервував у перший день.',
            answers: ['feeling'], hint: 'Спогад про минуле.',
            explanation: 'remember + -ing (спогад) → feeling.'
        },
        {
            id: 'w13', category: 'let + V', context: 'Пропонуєш допомогу колезі.',
            sentence: 'Let me ___ you with that.', verb: 'help',
            translation: 'Дай я тобі з цим допоможу.',
            answers: ['help'], hint: 'let + ?',
            explanation: 'let + V без to → help.'
        },
        {
            id: 'w14', category: 'make + V', context: 'Розповідаєш про суворого викладача.',
            sentence: 'My teacher made us ___ every new word three times.', verb: 'write',
            translation: 'Мій викладач змушував нас писати кожне нове слово тричі.',
            answers: ['write'], hint: 'make + людина + ?',
            explanation: 'make sb + V без to → write.'
        },
        {
            id: 'w15', category: 'used to', context: 'Порівнюєш минуле з теперішнім.',
            sentence: 'I ___ everything manually, but now I automate.', verb: 'test — колись',
            translation: 'Колись я тестував усе вручну, а тепер автоматизую.',
            answers: ['used to test'], hint: 'Звичка в минулому, якої вже немає.',
            explanation: 'used to + V → used to test.'
        },
        {
            id: 'w16', category: 'for + -ing', context: 'Пояснюєш новачку, що таке Postman.',
            sentence: 'Postman is a tool for ___ APIs.', verb: 'test',
            translation: 'Postman — це інструмент для тестування API.',
            answers: ['testing'], hint: 'Після прийменника for.',
            explanation: 'for + -ing (призначення речі) → testing.'
        }
    ];

    EP.registerTopic({
        id: 'gerund-infinitive',
        title: 'Gerund & Infinitive',
        brand: { main: 'Gerund & Infinitive', accent: 'doing · to do' },
        subtitle: 'doing, to do чи просто do: яку форму ставити після дієслова',
        footerTip: 'Порада: після прийменника — <b>-ing</b>, «щоб» — <b>to</b>, після <b>let / make</b> і модальних — без to. <b>stop / remember / try</b> змінюють зміст.',
        modules: ['overview', 'versus', 'trainer', 'write'],

        overview: {
            tabLabel: '🧭 Карта',
            intro: {
                label: '💡 Українською — «робити», англійською — три варіанти',
                visual: DIRECTION,
                html: [
                    'Ми кажемо «люблю тестувати», «вирішив тестувати», «дай перевірити» — завжди інфінітив.',
                    'Англійською після одних слів іде <b>doing</b>, після інших — <b>to do</b>, а після деяких — просто <b>do</b>. Ось чотири правила, які покривають більшість випадків:',
                    rulesHtml
                ]
            },
            columns: [
                { id: 'ing', label: '-ING', hint: 'enjoy doing, good at doing', tone: 'emerald' },
                { id: 'to', label: 'TO + V', hint: 'decide to do, щоб, easy to do', tone: 'violet' },
                { id: 'meaning', label: 'ЗМІНЮЄ ЗМІСТ', hint: 'stop, remember, try', tone: 'sky' },
                { id: 'bare', label: 'БЕЗ TO', hint: 'let, make, модальні', tone: 'amber' }
            ],
            items: ITEMS
        },

        versus: {
            tabLabel: '⚔️ Битва',
            title: '⚔️ doing чи to do: де змінюється зміст?',
            description: 'Обери пару і подивись, як одне дієслово змінює значення.',
            pairs: VERSUS_PAIRS
        },

        trainer: {
            tabLabel: '🎯 Тренажер',
            filters: [
                { id: 'ing', label: '-ing', match: { type: 'ing' } },
                { id: 'to', label: 'to + V', match: { type: 'to' } },
                { id: 'meaning', label: 'stop / remember / try', match: { type: 'meaning' } },
                { id: 'bare', label: 'Без to: let, make, модальні', match: { type: 'bare' } },
                { id: 'tricky', label: '🔥 Складні випадки', match: { tricky: true } }
            ],
            questions: QUESTIONS_DB
        },

        write: {
            tabLabel: '✍️ Написати',
            intro: {
                label: '✍️ doing, to do чи do?',
                html: [
                    'У дужках — дієслово, іноді з підказкою про зміст. Впиши його в потрібній формі разом з <b>to</b>, якщо він потрібен.',
                    'Наприклад: <i>(move)</i> після decided → <b>to move</b>.'
                ]
            },
            tasks: WRITE_TASKS
        }
    });
})();
