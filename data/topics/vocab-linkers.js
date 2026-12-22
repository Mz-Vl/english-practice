/**
 * Topic: My vocabulary — linking and formal words.
 * CONTENT ONLY: the word list. Tabs are built by EP.vocab.build (assets/js/core/vocab.js).
 * `n` is stored in the learning progress: never change or reuse a number, only add new ones.
 * Near-synonyms share `syn`, so they are never offered as each other's wrong options.
 */
(function () {
    'use strict';

    const W = (n, pos, en, ua, ctx, ex, exUa, note, more) => ({ n, pos, en, ua, ctx, ex, exUa, note, ...more });

    const WORDS = [
        W(1, 'linker', 'so that', 'для того щоб', 'Пояснюєш, навіщо логи.',
            'We added detailed logs [[so that]] we can find the cause faster.',
            'Ми додали детальні логи, щоб швидше знаходити причину.',
            'Мета + повне речення (підмет + дієслово), часто з can / could / will. Після in order to — просто дієслово.'),
        W(2, 'linker', 'consequently', 'як наслідок, отже', 'Звіт про інцидент.',
            'The database was down for an hour; [[consequently]], all payments failed.',
            'База даних не працювала годину; як наслідок, усі платежі не пройшли.',
            'Офіційне «тому»: між двома реченнями, після крапки чи крапки з комою, далі кома.', { syn: 'result' }),
        W(3, 'linker', 'therefore', 'тому, отже', 'Висновок у тест-звіті.',
            'All critical tests passed; [[therefore]], we recommend the release.',
            'Усі критичні тести пройшли, тому ми рекомендуємо реліз.',
            'Логічний висновок у письмовій мові. У розмові частіше so.', { syn: 'result' }),
        W(4, 'linker', 'however', 'однак, проте', 'Змішані результати.',
            'The new version is faster. [[However]], it uses more memory.',
            'Нова версія швидша. Однак вона використовує більше пам\'яті.',
            'Протиставлення між реченнями: на початку з комою після. У розмові — but.', { syn: 'contrast' }),
        W(5, 'linker', 'provided', 'за умови що', 'Умови релізу.',
            'We can release on Friday, [[provided]] the smoke tests pass.',
            'Ми можемо релізити в п\'ятницю за умови, що смоук-тести пройдуть.',
            'Provided (that) / providing — офіційне «якщо, але тільки якщо». Після нього — теперішній час, як після if.', { alt: ['provided that', 'providing'], syn: 'condition' }),
        W(6, 'linker', 'in case', 'на випадок, якщо', 'Готуєшся до демо.',
            'I\'ll record a backup video [[in case]] the live demo fails.',
            'Я запишу запасне відео на випадок, якщо живе демо не спрацює.',
            'Робимо зараз про всяк випадок. In case ≠ if: відео я запишу в будь-якому разі.', { syn: 'condition' }),
        W(7, 'linker', 'due to', 'через, завдяки (причина)', 'Повідомлення про затримку.',
            'The release is delayed [[due to]] a critical bug in payments.',
            'Реліз затримується через критичний баг у платежах.',
            'Після due to — іменник, не речення. Due — також «очікуваний до»: The report is due on Friday — звіт треба здати до п\'ятниці.', { syn: 'reason' }),
        W(8, 'linker', 'notwithstanding', 'незважаючи на', 'Офіційний лист.',
            '[[Notwithstanding]] the delays, the project was a success.',
            'Незважаючи на затримки, проєкт був успішним.',
            'Дуже офіційне despite: + іменник. Може стояти й після іменника: the delays notwithstanding. Пишеться notwithstanding.', { syn: 'contrast' }),
        W(9, 'linker', 'inasmuch as', 'оскільки, тією мірою, що', 'Юридичний текст.',
            'The test is useful [[inasmuch as]] it catches real user errors.',
            'Тест корисний тією мірою, що ловить реальні помилки користувачів.',
            'Дуже книжне «оскільки». У звичайній мові — because, since.', { syn: 'reason' }),
        W(10, 'linker', 'albeit', 'хоча й, хоч і', 'Оцінка результату.',
            'The fix worked, [[albeit]] only on Chrome.',
            'Виправлення спрацювало, хоча й лише в Chrome.',
            'Книжне «хоча»: зазвичай + прикметник, прислівник чи фраза без дієслова: albeit slowly, albeit small.', { syn: 'contrast' }),
        W(11, 'linker', 'by the same token', 'так само, з тієї ж причини', 'Аргумент на рев\'ю.',
            'Tests need reviews. [[By the same token]], test data needs reviews too.',
            'Тести потребують рев\'ю. Так само й тестові дані.',
            'Додаємо ще одну думку за тією самою логікою. Синонім — similarly.'),
        W(12, 'linker', 'what with', 'через (усе це)', 'Жалієшся на тиждень.',
            '[[What with]] the release and the audit, I had no time to rest.',
            'Через реліз і аудит у мене не було часу відпочити.',
            'Розмовне: перелік кількох причин, зазвичай неприємних: what with A and B…', { syn: 'reason' }),
        W(13, 'adv', 'subsequently', 'згодом, пізніше', 'Хронологія інциденту.',
            'The bug was reported in May and [[subsequently]] fixed in June.',
            'Про баг повідомили в травні, а згодом виправили в червні.',
            'Офіційне «потім, згодом». Не плутай з consequently — «як наслідок».'),
        W(14, 'adj', 'subsequent', 'наступний, подальший', 'Аналіз тестових запусків.',
            'The first run failed, but all [[subsequent]] runs passed.',
            'Перший запуск упав, але всі наступні пройшли.',
            'Той, що йде після: subsequent events, versions. Не «наслідок» (то consequence).'),
        W(15, 'adv', 'undoubtedly', 'безсумнівно', 'Ретроспектива.',
            'Automation has [[undoubtedly]] saved us hundreds of hours.',
            'Автоматизація безсумнівно заощадила нам сотні годин.',
            'Підсилює впевненість. Синоніми — without a doubt, definitely.'),
        W(16, 'phrase', 'be aware of', 'знати про, усвідомлювати', 'Попередження перед змінами.',
            'Please [[be aware of]] the downtime on Saturday night.',
            'Будь ласка, майте на увазі простій у суботу вночі.',
            'Be aware of something / that… — знати й мати на увазі. Awareness — обізнаність.'),
        W(17, 'phrase', 'resort to', 'вдаватися до (крайніх заходів)', 'Обговорення тайм-аутів у тестах.',
            'Don\'t [[resort to]] fixed waits; wait for the element instead.',
            'Не вдавайтеся до фіксованих очікувань — краще чекайте на елемент.',
            'Resort to something / doing something — використати як останній варіант. Після to — іменник або -ing.'),
        W(18, 'adv', 'seldom', 'рідко, зрідка', 'Правила релізів у команді.',
            'We [[seldom]] release on Fridays: nobody wants to fix bugs on the weekend.',
            'Ми рідко релізимо в п\'ятницю: ніхто не хоче лагодити баги на вихідних.',
            'Книжне rarely. Стоїть перед основним дієсловом: we seldom release. На початку речення вмикає інверсію: Seldom do we release… (тема «Inversion»).', { syn: 'rarely' }),
        W(19, 'adv', 'scarcely', 'ледве, майже не', 'Поганий зв\'язок на дзвінку.',
            'The connection was so bad that I could [[scarcely]] hear the client.',
            'Зв\'язок був такий поганий, що я ледве чув клієнта.',
            'Те саме, що hardly: уже заперечне, тому без not (не «couldn\'t scarcely»). Scarcely had I… when — інверсія «ледве… як» (тема «Inversion»).', { syn: 'rarely' })
    ];

    EP.registerTopic({
        id: 'vocab-linkers',
        title: 'Мій словник: зв\'язки й формальні слова',
        brand: { main: 'Мій словник', accent: 'зв\'язки й формальні слова' },
        subtitle: 'Слова з твого списку для листів, звітів і логічного мовлення',
        footerTip: 'Порада: у листі заміни одне <b>but</b> на <b>however</b> і одне <b>so</b> на <b>therefore</b> — і текст звучатиме професійніше.',
        ...EP.vocab.build(WORDS, {
            intro: {
                label: '📒 Слова з твого списку',
                html: [
                    'Зв\'язки для листів і звітів: причина, наслідок, умова, протиставлення.',
                    'Більшість із них — книжні. У розмові замість них звучать прості but, so, because.',
                    'Більше про зв\'язки й граматику після них — у темі «Connectors».'
                ]
            }
        })
    });
})();
