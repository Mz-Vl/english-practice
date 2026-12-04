/**
 * Topic: Collocations (words that naturally go together).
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
    const calquesHtml = `
        <div class="mt-3 grid gap-1.5 sm:grid-cols-2 text-xs" data-testid="calque-list">
            <div class="${CHIP} bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200">✗ <s>do a mistake</s> · <s>make research</s> · <s>strong traffic</s> · <s>say me</s></div>
            <div class="${CHIP} bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200">✓ make a mistake · do research · heavy traffic · tell me</div>
        </div>`;

    // -------------------------------------------------------------
    // 1. OVERVIEW: grouped by the "anchor" word
    // -------------------------------------------------------------
    const ITEMS = [
        {
            id: 'make_decision', column: 'make',
            name: 'make a decision', short: 'Ухвалити рішення',
            flow: [{ label: 'Не', value: 'do a decision ✗' }, { label: 'BrE', value: 'take a decision теж ок' }],
            formula: [
                { label: 'Колокація', value: 'make a decision (about / on sth)' },
                { label: 'Схожі', value: 'make a choice · make a plan · make an offer' }
            ],
            essence: 'Вирішити щось — результатом стає рішення.',
            nuance: 'Make — коли ти створюєш щось нове: рішення, вибір, план. «Make up your mind» — розмовне «визначитися».',
            markers: ['make a decision', 'make a choice', 'make up your mind'],
            scenarioTag: 'Планування',
            exampleEn: `We need to ${c('make a decision')} by Friday.`,
            exampleUa: 'Нам треба ухвалити рішення до п\'ятниці.',
            exampleWhy: 'Результат — рішення → make.'
        },
        {
            id: 'make_mistake', column: 'make',
            name: 'make a mistake', short: 'Зробити помилку',
            flow: [{ label: 'Не', value: 'do a mistake ✗' }, { label: 'Схоже', value: 'make an error' }],
            formula: [
                { label: 'Колокація', value: 'make a mistake / an error' },
                { label: 'Підсилення', value: 'a big / serious / common mistake' }
            ],
            essence: 'Помилитися. Помилка — це «результат», тому make.',
            nuance: '«Do a mistake» — найчастіша калька з української. Запам\'ятай: mistake, error, noise, mess — завжди з make.',
            markers: ['make a mistake', 'make an error', 'make a mess', 'make noise'],
            scenarioTag: 'Тест-дані',
            exampleEn: `Sorry, I ${c('made a mistake')} in the test data.`,
            exampleUa: 'Вибач, я зробив помилку в тестових даних.',
            exampleWhy: 'Помилка — результат → made a mistake.'
        },
        {
            id: 'make_progress', column: 'make',
            name: 'make progress', short: 'Досягти прогресу',
            flow: [{ label: 'Без', value: 'a: make progress' }, { label: 'Підсилення', value: 'good / great progress' }],
            formula: [
                { label: 'Колокація', value: 'make (good / slow) progress' },
                { label: 'Схожі', value: 'make an effort · make a difference' }
            ],
            essence: 'Просуватися вперед, мати результат.',
            nuance: 'Progress — незлічуваний: без a і без -s. «We\'ve made a lot of progress».',
            markers: ['make progress', 'make an effort', 'make a difference'],
            scenarioTag: 'Ретро',
            exampleEn: `We've ${c('made good progress')} this sprint.`,
            exampleUa: 'Ми добре просунулися цього спринту.',
            exampleWhy: 'Результат роботи → made progress.'
        },
        {
            id: 'make_sense', column: 'make',
            name: 'make sense / make sure', short: 'Мати сенс / переконатися',
            flow: [{ label: 'make sense', value: 'логічно, зрозуміло' }, { label: 'make sure', value: 'переконатися, перевірити' }],
            formula: [
                { label: 'make sense', value: 'It makes sense. · Does that make sense?' },
                { label: 'make sure', value: 'make sure (that) + речення' }
            ],
            essence: 'Дві найкорисніші фрази для робочих дзвінків.',
            nuance: '«Does that make sense?» — ввічливо перевірити, чи тебе зрозуміли. «Make sure the build is green» — QA-класика.',
            markers: ['does that make sense?', 'make sure', 'it makes sense'],
            scenarioTag: 'Дзвінок',
            exampleEn: `${c('Make sure')} the build is green before merging.`,
            exampleUa: 'Переконайся, що збірка зелена, перед мерджем.',
            exampleWhy: 'Переконатися → make sure.'
        },
        {
            id: 'do_research', column: 'do',
            name: 'do research', short: 'Провести дослідження',
            flow: [{ label: 'Не', value: 'make research ✗' }, { label: 'Без', value: 'a: research — незлічуване' }],
            formula: [
                { label: 'Колокація', value: 'do (some) research on / into sth' },
                { label: 'Схожі', value: 'do a test · do an analysis' }
            ],
            essence: 'Do — для діяльності, процесу, роботи.',
            nuance: 'Research — незлічуваний: «some research», не «a research». У формальному тексті також carry out research.',
            markers: ['do research', 'do some research', 'carry out research'],
            scenarioTag: 'Перед співбесідою',
            exampleEn: `I ${c('did some research')} about the company before the interview.`,
            exampleUa: 'Я почитав про компанію перед співбесідою.',
            exampleWhy: 'Діяльність, процес → do research.'
        },
        {
            id: 'do_best', column: 'do',
            name: 'do your best', short: 'Зробити все можливе',
            flow: [{ label: 'Форма', value: 'do + my/your/his best' }, { label: 'Схоже', value: 'try your best' }],
            formula: [
                { label: 'Колокація', value: "I'll do my best." },
                { label: 'Схоже', value: 'make an effort · try hard' }
            ],
            essence: 'Постаратися з усіх сил.',
            nuance: 'Притяжний займенник обов\'язковий: do MY best, не «do the best». «I\'ll do my best to finish it today».',
            markers: ["I'll do my best", 'do your best'],
            scenarioTag: 'Дедлайн',
            exampleEn: `I can't promise, but I'll ${c('do my best')}.`,
            exampleUa: 'Не можу обіцяти, але зроблю все можливе.',
            exampleWhy: 'Постаратися → do my best.'
        },
        {
            id: 'do_favour', column: 'do',
            name: 'do sb a favour', short: 'Зробити послугу',
            flow: [{ label: 'Порядок', value: 'do + кому + a favour' }, { label: 'Питання', value: 'Can you do me a favour?' }],
            formula: [
                { label: 'Колокація', value: 'do sb a favour (AmE: favor)' },
                { label: 'Синонім', value: 'ask sb a favour — попросити' }
            ],
            essence: 'Допомогти комусь, коли тебе попросили.',
            nuance: 'Не «make me a favour». «Can you do me a favour?» — дуже поширений початок прохання.',
            markers: ['do me a favour', 'ask a favour', 'I owe you one'],
            scenarioTag: 'Прохання',
            exampleEn: `Could you ${c('do me a favour')} and review my PR?`,
            exampleUa: 'Можеш зробити мені послугу й переглянути мій PR?',
            exampleWhy: 'Послуга → do sb a favour.'
        },
        {
            id: 'do_work', column: 'do',
            name: 'do work / homework / tasks', short: 'Робити роботу, справи',
            flow: [{ label: 'Що', value: 'робота, обов\'язки, хатні справи' }, { label: 'Приклади', value: 'do the dishes, do the shopping' }],
            formula: [
                { label: 'Робота', value: 'do work · do a task · do homework' },
                { label: 'Дім', value: 'do the dishes · do the laundry · do the shopping' }
            ],
            essence: 'Do — для щоденних справ, обов\'язків, роботи без конкретного «продукту».',
            nuance: 'Лайфхак: «make» → щось з\'являється (cake, plan, mess); «do» → просто виконуєш дію (dishes, homework).',
            markers: ['do the dishes', 'do homework', 'do the shopping', 'do a task'],
            scenarioTag: 'Вечір удома',
            exampleEn: `I'll ${c('do the dishes')} after dinner.`,
            exampleUa: 'Я помию посуд після вечері.',
            exampleWhy: 'Хатній обов\'язок → do the dishes.'
        },
        {
            id: 'take_break', column: 'take',
            name: 'take a break', short: 'Зробити перерву',
            flow: [{ label: 'Не', value: 'make a break ✗' }, { label: 'BrE', value: 'have a break теж ок' }],
            formula: [
                { label: 'Колокація', value: 'take / have a (short / coffee) break' },
                { label: 'Схожі', value: 'take a day off · take a nap' }
            ],
            essence: 'Відпочити трохи від роботи.',
            nuance: '«Make a break» — калька. А от «take a day off» — взяти вихідний.',
            markers: ['take a break', 'take a day off', 'coffee break'],
            scenarioTag: 'Довгий мітинг',
            exampleEn: `Let's ${c('take a short break')} and continue at 3.`,
            exampleUa: 'Давайте зробимо коротку перерву й продовжимо о третій.',
            exampleWhy: 'Перерва → take a break.'
        },
        {
            id: 'take_part', column: 'take',
            name: 'take part in', short: 'Брати участь',
            flow: [{ label: 'Прийменник', value: 'in' }, { label: 'Схоже', value: 'participate in' }],
            formula: [
                { label: 'Колокація', value: 'take part in sth' },
                { label: 'Схожі', value: 'take place — відбуватися' }
            ],
            essence: 'Брати участь у події, проєкті, змаганні.',
            nuance: 'Не плутай: take part — брати участь, take place — відбуватися («The meeting takes place on Monday»).',
            markers: ['take part in', 'take place', 'participate in'],
            scenarioTag: 'Хакатон',
            exampleEn: `Our team ${c('took part in')} a hackathon last year.`,
            exampleUa: 'Минулого року наша команда брала участь у хакатоні.',
            exampleWhy: 'Участь → took part in.'
        },
        {
            id: 'take_responsibility', column: 'take',
            name: 'take responsibility / a risk', short: 'Взяти відповідальність / ризикнути',
            flow: [{ label: 'Відповідальність', value: 'for sth' }, { label: 'Ризик', value: 'take a risk' }],
            formula: [
                { label: 'Колокація', value: 'take responsibility for sth' },
                { label: 'Схожі', value: 'take a risk · take action · take notes' }
            ],
            essence: 'Take — «взяти на себе»: відповідальність, ризик, дію, нотатки.',
            nuance: '«Take notes» — записувати на мітингу (не «make notes» в цьому значенні). «Take action» — вжити заходів.',
            markers: ['take responsibility', 'take a risk', 'take notes', 'take action'],
            scenarioTag: 'Інцидент',
            exampleEn: `I ${c('take full responsibility')} for the missed bug.`,
            exampleUa: 'Я беру на себе повну відповідальність за пропущений баг.',
            exampleWhy: 'Взяти на себе → take responsibility.'
        },
        {
            id: 'have_look', column: 'take',
            name: 'have a look / have a meeting', short: 'Поглянути / провести зустріч',
            flow: [{ label: 'have', value: 'досвід, подія' }, { label: '≈', value: 'take a look' }],
            formula: [
                { label: 'Колокація', value: 'have a look (at sth) · have a meeting / a call' },
                { label: 'Їжа й відпочинок', value: 'have lunch · have a good time' }
            ],
            essence: 'Have — для подій і досвіду: зустріч, дзвінок, обід, гарний час.',
            nuance: '«Have a look» = «take a look» — обидва природні. «We have a meeting at 10», а не «we make a meeting».',
            markers: ['have a look', 'have a meeting', 'have a call', 'have lunch'],
            scenarioTag: 'Код-рев\'ю',
            exampleEn: `Can you ${c('have a look')} at my test cases?`,
            exampleUa: 'Можеш поглянути на мої тест-кейси?',
            exampleWhy: 'Поглянути → have a look.'
        },
        {
            id: 'pay_attention', column: 'other',
            name: 'pay attention', short: 'Звертати увагу',
            flow: [{ label: 'Не', value: 'give / make attention ✗' }, { label: 'Прийменник', value: 'to' }],
            formula: [
                { label: 'Колокація', value: 'pay attention to sth' },
                { label: 'Схожі', value: 'pay a visit · pay a compliment' }
            ],
            essence: 'Звертати увагу, бути уважним.',
            nuance: 'В англійській увагу «платять» — pay. Пам\'ятай про to: pay attention TO details.',
            markers: ['pay attention to', 'pay close attention', 'pay a visit'],
            scenarioTag: 'Тест-план',
            exampleEn: `Please ${c('pay attention to')} the edge cases.`,
            exampleUa: 'Будь ласка, зверни увагу на граничні випадки.',
            exampleWhy: 'Звертати увагу → pay attention to.'
        },
        {
            id: 'meet_deadline', column: 'other',
            name: 'meet a deadline', short: 'Вкластися в дедлайн',
            flow: [{ label: 'Вкластися', value: 'meet a deadline' }, { label: 'Не вкластися', value: 'miss a deadline' }],
            formula: [
                { label: 'Колокація', value: 'meet / miss a deadline' },
                { label: 'Схожі', value: 'meet requirements · meet expectations' }
            ],
            essence: 'Встигнути зробити до терміну.',
            nuance: 'Meet тут = «відповідати вимогам»: meet a deadline, meet the requirements (відповідати вимогам) — дуже частотне в QA.',
            markers: ['meet a deadline', 'miss a deadline', 'meet the requirements'],
            scenarioTag: 'Реліз',
            exampleEn: `We worked late, but we ${c('met the deadline')}.`,
            exampleUa: 'Ми працювали допізна, але вклалися в дедлайн.',
            exampleWhy: 'Встигли до терміну → met the deadline.'
        },
        {
            id: 'heavy_traffic', column: 'other',
            name: 'heavy traffic / heavy rain', short: 'Щільний рух / сильний дощ',
            flow: [{ label: 'heavy', value: 'traffic, rain, smoker' }, { label: 'Не', value: 'strong traffic ✗' }],
            formula: [
                { label: 'heavy', value: 'heavy traffic · heavy rain · heavy workload' },
                { label: 'Протилежне', value: 'light traffic · light rain' }
            ],
            essence: 'Heavy — «важкий»: багато, інтенсивно.',
            nuance: 'Українською «сильний дощ», але англійською — heavy rain. А от вітер — strong wind.',
            markers: ['heavy traffic', 'heavy rain', 'heavy workload'],
            scenarioTag: 'Запізнення',
            exampleEn: `Sorry I'm late — there was ${c('heavy traffic')}.`,
            exampleUa: 'Вибач за запізнення — були затори.',
            exampleWhy: 'Багато машин → heavy traffic.'
        },
        {
            id: 'strong_coffee', column: 'other',
            name: 'strong coffee / high chance', short: 'Міцна кава / великий шанс',
            flow: [{ label: 'strong', value: 'coffee, wind, accent' }, { label: 'high', value: 'chance, price, risk' }],
            formula: [
                { label: 'strong', value: 'strong coffee · strong wind · strong opinion' },
                { label: 'high', value: 'high chance · high price · high risk · high priority' }
            ],
            essence: 'Прикметники, які «дружать» з певними іменниками.',
            nuance: '«Великий шанс» — high chance, не big. «Висока ціна» — high price, а не «expensive price». High priority — привіт, Jira!',
            markers: ['strong coffee', 'high priority', 'high risk', 'high price'],
            scenarioTag: 'Ранок',
            exampleEn: `I need a cup of ${c('strong coffee')} before the standup.`,
            exampleUa: 'Мені треба чашку міцної кави перед стендапом.',
            exampleWhy: 'Міцна кава → strong coffee.'
        }
    ];

    // -------------------------------------------------------------
    // 2. VERSUS
    // -------------------------------------------------------------
    const VERSUS_PAIRS = [
        {
            id: 'make_vs_do',
            title: 'make vs do',
            subtitle: 'Створити чи виконати?',
            leftName: 'make', leftTag: 'Є результат, продукт',
            leftRule: 'Щось з\'являється: рішення, план, помилка, прогрес, шум.',
            leftExample: `${L('make')} a decision · ${L('make')} a mistake · ${L('make')} progress`,
            leftUa: 'ухвалити рішення · помилитися · просунутися',
            rightName: 'do', rightTag: 'Діяльність, обов\'язок',
            rightRule: 'Виконуєш дію чи роботу: дослідження, завдання, справи.',
            rightExample: `${R('do')} research · ${R('do')} a task · ${R('do')} the dishes`,
            rightUa: 'провести дослідження · виконати завдання · помити посуд',
            lifehack: 'Спитай себе: після дії з\'явилося щось нове? → make. Просто виконав роботу? → do. Сумнівно — запам\'ятай як готовий блок.'
        },
        {
            id: 'say_vs_tell',
            title: 'say vs tell',
            subtitle: 'Сказати щось чи сказати комусь?',
            leftName: 'say', leftTag: 'say + що',
            leftRule: 'Без людини одразу після дієслова. Якщо треба людину — say TO sb.',
            leftExample: `She ${L('said')} that the build was broken.`,
            leftUa: 'Вона сказала, що збірка зламана.',
            rightName: 'tell', rightTag: 'tell + кому + що',
            rightRule: 'Одразу після tell — людина (tell me, tell the team).',
            rightExample: `She ${R('told me')} that the build was broken.`,
            rightUa: 'Вона сказала мені, що збірка зламана.',
            lifehack: 'Готові блоки: say hello / sorry / goodbye; tell the truth / a lie / a story / a joke. «Say me» ✗ — завжди tell me.'
        },
        {
            id: 'heavy_vs_strong',
            title: 'heavy vs strong',
            subtitle: 'Обидва «сильний» українською',
            leftName: 'heavy', leftTag: 'Багато, інтенсивно',
            leftRule: 'Кількість чи інтенсивність: дощ, рух, навантаження.',
            leftExample: `${L('heavy')} rain · ${L('heavy')} traffic · ${L('heavy')} workload`,
            leftUa: 'сильний дощ · щільний рух · велике навантаження',
            rightName: 'strong', rightTag: 'Сила, концентрація',
            rightRule: 'Сила чи міцність: вітер, кава, акцент, аргумент.',
            rightExample: `${R('strong')} wind · ${R('strong')} coffee · ${R('strong')} argument`,
            rightUa: 'сильний вітер · міцна кава · сильний аргумент',
            lifehack: 'Дощ і сніг — heavy, вітер — strong. Це не логіка, а звичка мови, тож краще вчити парами.'
        },
        {
            id: 'high_vs_tall',
            title: 'high vs tall',
            subtitle: 'Висока ціна чи висока людина?',
            leftName: 'high', leftTag: 'Рівень, кількість',
            leftRule: 'Абстрактні речі й рівні: ціна, шанс, ризик, пріоритет, гора.',
            leftExample: `${L('high')} price · ${L('high')} chance · ${L('high')} priority`,
            leftUa: 'висока ціна · великий шанс · високий пріоритет',
            rightName: 'tall', rightTag: 'Ріст, вузьке й високе',
            rightRule: 'Люди, дерева, будинки — те, що виросло вгору.',
            rightExample: `a ${R('tall')} man · a ${R('tall')} building · a ${R('tall')} tree`,
            rightUa: 'високий чоловік · висока будівля · високе дерево',
            lifehack: 'Людина — завжди tall. Ціна — high (не «expensive price»): expensive — це про сам товар.'
        },
        {
            id: 'lose_vs_miss',
            title: 'lose vs miss',
            subtitle: 'Загубити чи пропустити?',
            leftName: 'lose', leftTag: 'Загубити, програти',
            leftRule: 'Річ зникла або ти програв.',
            leftExample: `I ${L('lost')} my keys. · We ${L('lost')} the match.`,
            leftUa: 'Я загубив ключі. · Ми програли матч.',
            rightName: 'miss', rightTag: 'Пропустити, сумувати',
            rightRule: 'Не встиг, пропустив подію або сумуєш за кимось.',
            rightExample: `I ${R('missed')} the bus. · I ${R('miss')} you.`,
            rightUa: 'Я спізнився на автобус. · Я сумую за тобою.',
            lifehack: 'Транспорт, дедлайн, зустріч, дзвінок, баг під час тестування → miss. «I lost the bus» ✗.'
        },
        {
            id: 'meet_vs_keep',
            title: 'meet a deadline vs keep a promise',
            subtitle: 'Дієслова для зобов\'язань',
            leftName: 'meet', leftTag: 'Відповідати вимогам',
            leftRule: 'Дедлайн, вимоги, очікування, критерії.',
            leftExample: `We ${L('met')} the deadline and the requirements.`,
            leftUa: 'Ми вклалися в дедлайн і виконали вимоги.',
            rightName: 'keep', rightTag: 'Дотримати слова',
            rightRule: 'Обіцянка, слово, таємниця.',
            rightExample: `She always ${R('keeps')} her promises.`,
            rightUa: 'Вона завжди дотримує обіцянок.',
            lifehack: 'Протилежні: miss a deadline, break a promise. Для QA must-have: meet the acceptance criteria.'
        }
    ];

    // -------------------------------------------------------------
    // 3. TRAINER QUESTIONS (24 REAL-LIFE SITUATIONS)
    // -------------------------------------------------------------
    const QUESTIONS_DB = [
        {
            id: 1, type: 'make_do', tricky: false, category: 'make a decision',
            context: 'Команда довго обговорює, який фреймворк обрати.',
            sentence: 'We need to ___ a decision by Friday.',
            translation: 'Нам треба ухвалити рішення до п\'ятниці.',
            options: ['make', 'do', 'have', 'get'], correct: 0, tenseName: 'make a decision',
            explanation: 'Рішення — результат → make a decision.', visualHint: 'make → результат'
        },
        {
            id: 2, type: 'make_do', tricky: true, category: 'do research',
            context: 'Розповідаєш, як готувався до співбесіди.',
            sentence: 'I ___ a lot of research before the interview.',
            translation: 'Я багато чого дослідив перед співбесідою.',
            options: ['did', 'made', 'took', 'had'], correct: 0, tenseName: 'do research',
            explanation: 'Research — діяльність → do research. «Make research» — калька.', visualHint: 'do → діяльність'
        },
        {
            id: 3, type: 'make_do', tricky: true, category: 'make a mistake',
            context: 'Помічаєш, що в тестових даних неправильна дата.',
            sentence: 'Sorry, I ___ a mistake in the test data.',
            translation: 'Вибач, я зробив помилку в тестових даних.',
            options: ['made', 'did', 'took', 'had'], correct: 0, tenseName: 'make a mistake',
            explanation: 'Завжди make a mistake. «Do a mistake» — найчастіша помилка українців.', visualHint: 'make a mistake'
        },
        {
            id: 4, type: 'make_do', tricky: true, category: 'do a favour',
            context: 'Просиш колегу підстрахувати тебе.',
            sentence: 'Could you ___ me a favour?',
            translation: 'Можеш зробити мені послугу?',
            options: ['do', 'make', 'take', 'give'], correct: 0, tenseName: 'do sb a favour',
            explanation: 'Стала фраза: do sb a favour.', visualHint: 'do me a favour'
        },
        {
            id: 5, type: 'make_do', tricky: false, category: 'do your best',
            context: 'Підтримуєш друга перед іспитом.',
            sentence: 'Don\'t worry, just ___ your best.',
            translation: 'Не хвилюйся, просто зроби все, що можеш.',
            options: ['do', 'make', 'take', 'give'], correct: 0, tenseName: 'do your best',
            explanation: 'Стала фраза: do your best.', visualHint: 'do + your best'
        },
        {
            id: 6, type: 'make_do', tricky: true, category: 'make progress',
            context: 'Підбиваєш підсумки спринту на ретро.',
            sentence: 'We\'ve ___ good progress this sprint.',
            translation: 'Ми добре просунулися цього спринту.',
            options: ['made', 'done', 'taken', 'had'], correct: 0, tenseName: 'make progress',
            explanation: 'Прогрес — результат → make progress.', visualHint: 'make progress'
        },
        {
            id: 7, type: 'make_do', tricky: false, category: 'make sense',
            context: 'Читаєш дивне повідомлення про помилку.',
            sentence: 'This error message doesn\'t ___ any sense.',
            translation: 'Це повідомлення про помилку не має жодного сенсу.',
            options: ['make', 'do', 'have', 'take'], correct: 0, tenseName: 'make sense',
            explanation: 'Мати сенс → make sense.', visualHint: 'make sense'
        },
        {
            id: 8, type: 'make_do', tricky: false, category: 'do the dishes',
            context: 'Домовляєшся з партнером про хатні справи.',
            sentence: 'I\'ll ___ the dishes after dinner.',
            translation: 'Я помию посуд після вечері.',
            options: ['do', 'make', 'take', 'have'], correct: 0, tenseName: 'do the dishes',
            explanation: 'Хатні справи → do the dishes / the laundry / the shopping.', visualHint: 'do → обов\'язки'
        },
        {
            id: 9, type: 'make_do', tricky: false, category: 'make sure',
            context: 'Нагадуєш новачку правило мерджу.',
            sentence: 'Please ___ sure the build is green before merging.',
            translation: 'Будь ласка, переконайся, що збірка зелена, перед мерджем.',
            options: ['make', 'do', 'take', 'get'], correct: 0, tenseName: 'make sure',
            explanation: 'Переконатися → make sure.', visualHint: 'make sure'
        },
        {
            id: 10, type: 'verb', tricky: false, category: 'take a break',
            context: 'Мітинг триває вже другу годину.',
            sentence: 'Let\'s ___ a short break.',
            translation: 'Давайте зробимо коротку перерву.',
            options: ['take', 'make', 'do', 'get'], correct: 0, tenseName: 'take a break',
            explanation: 'Перерва → take (або have) a break. «Make a break» — калька.', visualHint: 'take a break ☕'
        },
        {
            id: 11, type: 'verb', tricky: false, category: 'have a look',
            context: 'Просиш колегу глянути на твій PR.',
            sentence: 'Can you ___ a look at my pull request?',
            translation: 'Можеш поглянути на мій пул-реквест?',
            options: ['have', 'make', 'do', 'pay'], correct: 0, tenseName: 'have a look',
            explanation: 'Поглянути → have a look (або take a look).', visualHint: 'have a look 👀'
        },
        {
            id: 12, type: 'verb', tricky: true, category: 'pay attention',
            context: 'Інструктуєш новачка перед тестуванням форми.',
            sentence: 'Please ___ attention to the edge cases.',
            translation: 'Будь ласка, зверни увагу на граничні випадки.',
            options: ['pay', 'give', 'make', 'take'], correct: 0, tenseName: 'pay attention',
            explanation: 'Увагу в англійській «платять» → pay attention to.', visualHint: 'pay attention to'
        },
        {
            id: 13, type: 'verb', tricky: true, category: 'meet a deadline',
            context: 'Реліз через два дні, а роботи ще багато.',
            sentence: 'We have to ___ the deadline no matter what.',
            translation: 'Ми мусимо вкластися в дедлайн за будь-яку ціну.',
            options: ['meet', 'catch', 'do', 'hold'], correct: 0, tenseName: 'meet a deadline',
            explanation: 'Вкластися в термін → meet a deadline. Не вкластися → miss a deadline.', visualHint: 'meet ✓ / miss ✗'
        },
        {
            id: 14, type: 'verb', tricky: false, category: 'take part in',
            context: 'Запрошуєш усіх на ретроспективу.',
            sentence: 'Everyone should ___ part in the retro.',
            translation: 'Кожен має взяти участь у ретро.',
            options: ['take', 'make', 'do', 'have'], correct: 0, tenseName: 'take part in',
            explanation: 'Брати участь → take part in.', visualHint: 'take part in'
        },
        {
            id: 15, type: 'verb', tricky: false, category: 'take responsibility',
            context: 'Визнаєш, що пропустив баг у продакшн.',
            sentence: 'I ___ full responsibility for this bug.',
            translation: 'Я беру на себе повну відповідальність за цей баг.',
            options: ['take', 'make', 'do', 'give'], correct: 0, tenseName: 'take responsibility',
            explanation: 'Взяти на себе → take responsibility.', visualHint: 'take → взяти на себе'
        },
        {
            id: 16, type: 'verb', tricky: true, category: 'miss vs lose',
            context: 'Біжиш на вокзал, а потяг вже відправляється.',
            sentence: 'Hurry up or we\'ll ___ the train!',
            translation: 'Швидше, бо спізнимося на потяг!',
            options: ['miss', 'lose', 'skip', 'fail'], correct: 0, tenseName: 'miss',
            explanation: 'Не встигнути на транспорт → miss. Lose — загубити річ.', visualHint: '🚆💨 → miss'
        },
        {
            id: 17, type: 'verb', tricky: false, category: 'lose vs miss',
            context: 'Знову шукаєш ключі перед виходом.',
            sentence: 'I always ___ my keys!',
            translation: 'Я вічно гублю ключі!',
            options: ['lose', 'miss', 'skip', 'fail'], correct: 0, tenseName: 'lose',
            explanation: 'Загубити річ → lose.', visualHint: '🔑❓ → lose'
        },
        {
            id: 18, type: 'verb', tricky: true, category: 'say vs tell',
            context: 'Підозрюєш, що колега щось приховує про дедлайн.',
            sentence: 'Can you ___ me the truth?',
            translation: 'Можеш сказати мені правду?',
            options: ['tell', 'say', 'speak', 'talk'], correct: 0, tenseName: 'tell the truth',
            explanation: 'Після дієслова одразу людина (me) → tell. Та й сама фраза — tell the truth.', visualHint: 'tell + кому'
        },
        {
            id: 19, type: 'adjective', tricky: false, category: 'heavy traffic',
            context: 'Пояснюєш, чому запізнився на роботу.',
            sentence: 'I was late because of ___ traffic.',
            translation: 'Я запізнився через затори.',
            options: ['heavy', 'strong', 'big', 'hard'], correct: 0, tenseName: 'heavy traffic',
            explanation: 'Щільний рух → heavy traffic.', visualHint: '🚗🚗🚗 → heavy'
        },
        {
            id: 20, type: 'adjective', tricky: true, category: 'strong coffee',
            context: 'Важкий ранок після нічного релізу.',
            sentence: 'I need a cup of ___ coffee.',
            translation: 'Мені потрібна чашка міцної кави.',
            options: ['strong', 'heavy', 'hard', 'powerful'], correct: 0, tenseName: 'strong coffee',
            explanation: 'Міцна кава / чай → strong.', visualHint: '☕💪 → strong'
        },
        {
            id: 21, type: 'adjective', tricky: true, category: 'high chance',
            context: 'Дивишся прогноз погоди перед пікніком.',
            sentence: 'There\'s a ___ chance it will rain tomorrow.',
            translation: 'Є великий шанс, що завтра буде дощ.',
            options: ['high', 'tall', 'long', 'heavy'], correct: 0, tenseName: 'high chance',
            explanation: 'Шанс, ризик, ціна, пріоритет → high.', visualHint: '📈 → high'
        },
        {
            id: 22, type: 'adjective', tricky: false, category: 'heavy rain',
            context: 'Розповідаєш, чому скасували прогулянку.',
            sentence: 'The walk was cancelled because of ___ rain.',
            translation: 'Прогулянку скасували через сильний дощ.',
            options: ['heavy', 'strong', 'big', 'tall'], correct: 0, tenseName: 'heavy rain',
            explanation: 'Сильний дощ → heavy rain (а вітер — strong wind).', visualHint: '🌧️🌧️ → heavy'
        },
        {
            id: 23, type: 'adjective', tricky: false, category: 'strong wind',
            context: 'Після шторму біля офісу впало дерево.',
            sentence: 'A ___ wind knocked down the tree.',
            translation: 'Сильний вітер повалив дерево.',
            options: ['strong', 'heavy', 'hard', 'tall'], correct: 0, tenseName: 'strong wind',
            explanation: 'Вітер → strong wind. Дощ — heavy rain.', visualHint: '💨 → strong'
        },
        {
            id: 24, type: 'adjective', tricky: true, category: 'high price',
            context: 'Обговорюєте з колегами ціни на оренду житла.',
            sentence: 'Rent prices in the city are too ___.',
            translation: 'Ціни на оренду в місті надто високі.',
            options: ['high', 'expensive', 'tall', 'big'], correct: 0, tenseName: 'high prices',
            explanation: 'Ціни — high / low. Expensive — про сам товар: «Rent is expensive».', visualHint: 'price → high'
        }
    ];

    // -------------------------------------------------------------
    // 4. WRITE IT YOURSELF: recall the missing collocation partner
    // -------------------------------------------------------------
    const WRITE_TASKS = [
        {
            id: 'w1', category: 'make a decision', context: 'Обговорення затягнулося.',
            sentence: 'We have to ___ a decision today.', verb: 'ухвалити',
            translation: 'Ми маємо ухвалити рішення сьогодні.',
            answers: ['make', 'take'], hint: 'Рішення — це результат.',
            explanation: 'make a decision (BrE також take a decision).'
        },
        {
            id: 'w2', category: 'make a mistake', context: 'Зізнаєшся керівнику.',
            sentence: 'I ___ a mistake in the report yesterday.', verb: 'зробив',
            translation: 'Учора я зробив помилку у звіті.',
            answers: ['made'], hint: 'Не do! Минулий час.',
            explanation: 'make a mistake → made a mistake.'
        },
        {
            id: 'w3', category: 'do research', context: 'Розповідаєш про підготовку до співбесіди.',
            sentence: 'I ___ some research about the company.', verb: 'провів',
            translation: 'Я трохи дослідив компанію.',
            answers: ['did'], hint: 'Діяльність, минулий час.',
            explanation: 'do research → did some research.'
        },
        {
            id: 'w4', category: 'take a break', context: 'Ти втомився після двох годин тестування.',
            sentence: 'Let\'s ___ a break — I\'m exhausted.', verb: 'зробити перерву',
            translation: 'Давай зробимо перерву — я виснажений.',
            answers: ['take', 'have'], hint: 'Не make!',
            explanation: 'take / have a break.'
        },
        {
            id: 'w5', category: 'have a look', context: 'Просиш розробника глянути на баг.',
            sentence: 'Could you ___ a look at this bug?', verb: 'поглянути',
            translation: 'Можеш поглянути на цей баг?',
            answers: ['have', 'take'], hint: 'Два варіанти правильні.',
            explanation: 'have / take a look.'
        },
        {
            id: 'w6', category: 'pay attention', context: 'Даєш пораду новачку.',
            sentence: 'Always ___ attention to the error messages.', verb: 'звертай',
            translation: 'Завжди звертай увагу на повідомлення про помилки.',
            answers: ['pay'], hint: 'Увагу «платять».',
            explanation: 'pay attention to.'
        },
        {
            id: 'w7', category: 'meet a deadline', context: 'Радієш на ретро.',
            sentence: 'We managed to ___ the deadline!', verb: 'вкластися в',
            translation: 'Нам вдалося вкластися в дедлайн!',
            answers: ['meet'], hint: 'Протилежне — miss.',
            explanation: 'meet a deadline.'
        },
        {
            id: 'w8', category: 'do a favour', context: 'Просиш сусіда про допомогу.',
            sentence: 'Can you ___ me a favour?', verb: 'зробити послугу',
            translation: 'Можеш зробити мені послугу?',
            answers: ['do'], hint: 'Не make!',
            explanation: 'do sb a favour.'
        },
        {
            id: 'w9', category: 'miss', context: 'Пишеш у чат, що запізнюєшся.',
            sentence: 'Sorry, I ___ the bus and I\'ll be ten minutes late.', verb: 'не встиг на',
            translation: 'Вибач, я не встиг на автобус і запізнюся на десять хвилин.',
            answers: ['missed'], hint: 'Не lost! Минулий час.',
            explanation: 'Не встигнути на транспорт → miss → missed.'
        },
        {
            id: 'w10', category: 'make sense', context: 'Читаєш незрозумілу вимогу в тікеті.',
            sentence: 'This requirement doesn\'t ___ sense.', verb: 'мати',
            translation: 'Ця вимога не має сенсу.',
            answers: ['make'], hint: 'Не have!',
            explanation: 'make sense.'
        },
        {
            id: 'w11', category: 'take part in', context: 'Розповідаєш на співбесіді про досвід.',
            sentence: 'Last year I ___ part in a big testing conference.', verb: 'взяв участь',
            translation: 'Минулого року я взяв участь у великій конференції з тестування.',
            answers: ['took'], hint: 'take → минулий час.',
            explanation: 'take part in → took part in.'
        },
        {
            id: 'w12', category: 'do your best', context: 'Обіцяєш менеджеру встигнути.',
            sentence: 'I can\'t promise, but I\'ll ___ my best.', verb: 'зроблю все можливе',
            translation: 'Не можу обіцяти, але зроблю все можливе.',
            answers: ['do', 'try'], hint: 'Не make!',
            explanation: 'do (або try) my best.'
        },
        {
            id: 'w13', category: 'heavy traffic', context: 'Пояснюєш запізнення.',
            sentence: 'I was stuck in ___ traffic for an hour.', verb: 'щільний',
            translation: 'Я годину простояв у заторі.',
            answers: ['heavy'], hint: 'Не strong!',
            explanation: 'heavy traffic.'
        },
        {
            id: 'w14', category: 'strong coffee', context: 'Ранок після нічного релізу.',
            sentence: 'I need some ___ coffee to wake up.', verb: 'міцна',
            translation: 'Мені треба міцної кави, щоб прокинутися.',
            answers: ['strong'], hint: 'Як «сильний».',
            explanation: 'strong coffee.'
        },
        {
            id: 'w15', category: 'tell', context: 'Просиш колегу пояснити.',
            sentence: 'Can you ___ me how to run these tests?', verb: 'сказати / пояснити',
            translation: 'Можеш пояснити мені, як запускати ці тести?',
            answers: ['tell', 'show'], hint: 'Після дієслова одразу me — значить, не say.',
            explanation: 'tell me (або show me) how to…'
        },
        {
            id: 'w16', category: 'high priority', context: 'Встановлюєш пріоритет бага в Jira.',
            sentence: 'This bug blocks payments, so it has ___ priority.', verb: 'високий',
            translation: 'Цей баг блокує оплату, тож у нього високий пріоритет.',
            answers: ['high', 'top'], hint: 'Як високий рівень.',
            explanation: 'high (або top) priority.'
        }
    ];

    EP.registerTopic({
        id: 'collocations',
        title: 'Collocations',
        brand: { main: 'Collocations', accent: 'make · do · take' },
        subtitle: 'Слова, які «дружать»: як звучати природно, а не як переклад',
        footerTip: 'Порада: вчи не окремі слова, а готові блоки — <b>make a decision</b>, <b>do research</b>, <b>take a break</b>, <b>heavy traffic</b>.',
        modules: ['overview', 'versus', 'trainer', 'write'],

        overview: {
            tabLabel: '🧭 Карта',
            intro: {
                label: '💡 Колокації не перекладаються дослівно',
                html: [
                    'Колокація — пара слів, які носії мови вживають разом за звичкою.',
                    'Граматично <i>do a mistake</i> чи <i>strong rain</i> виглядають нормально, але звучать як переклад з української. Тому вчи слова готовими блоками, і мова звучатиме природно.',
                    calquesHtml
                ]
            },
            columns: [
                { id: 'make', label: 'MAKE', hint: 'З\'являється результат', tone: 'emerald' },
                { id: 'do', label: 'DO', hint: 'Діяльність, робота, справи', tone: 'violet' },
                { id: 'take', label: 'TAKE / HAVE', hint: 'Взяти на себе, подія, досвід', tone: 'sky' },
                { id: 'other', label: 'PAY · MEET · ПРИКМЕТНИКИ', hint: 'Інші сталі пари', tone: 'amber' }
            ],
            items: ITEMS
        },

        versus: {
            tabLabel: '⚔️ Битва',
            title: '⚔️ Битва колокацій: українською одне слово, англійською — два',
            description: 'Обери пару і подивись, з якими словами «дружить» кожне.',
            pairs: VERSUS_PAIRS
        },

        trainer: {
            tabLabel: '🎯 Тренажер',
            filters: [
                { id: 'make_do', label: 'make чи do', match: { type: 'make_do' } },
                { id: 'verb', label: 'take, have, pay, miss…', match: { type: 'verb' } },
                { id: 'adjective', label: 'Прикметник + іменник', match: { type: 'adjective' } },
                { id: 'tricky', label: '🔥 Складні випадки', match: { tricky: true } }
            ],
            questions: QUESTIONS_DB
        },

        write: {
            tabLabel: '✍️ Написати',
            intro: {
                label: '✍️ Допиши пару',
                html: [
                    'Впиши слово, яке природно «дружить» з іншим словом у реченні. У дужках — значення українською.',
                    'Зверни увагу на час: <i>(зробив)</i> a mistake → <b>made</b>.'
                ]
            },
            tasks: WRITE_TASKS
        }
    });
})();
