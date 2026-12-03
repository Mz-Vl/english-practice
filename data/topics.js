/**
 * Topic registry. The home page builds its cards from this list,
 * and topic.html?id=<id> loads the matching data file.
 *
 * status: 'ready'   — the topic is available
 *         'planned' — shown on the home page as "coming soon"
 */
EP.TOPIC_REGISTRY = [
    {
        id: 'perfect-tenses',
        file: 'data/topics/perfect-tenses.js',
        icon: '⏳',
        title: 'Perfect & Perfect Continuous',
        description: 'Карта часів на таймлайні, «битва» схожих часів і тренажер на реальних ситуаціях.',
        tags: ['Grammar', 'Tenses'],
        status: 'ready'
    },
    {
        id: 'conditionals',
        file: 'data/topics/conditionals.js',
        icon: '🔀',
        title: 'Conditionals',
        description: 'Zero, First, Second, Third та Mixed: карта умов, «битва» схожих форм і тренажер на 24 ситуаціях.',
        tags: ['Grammar', 'Conditionals'],
        status: 'ready'
    },
    {
        id: 'passive-voice',
        file: 'data/topics/passive-voice.js',
        icon: '🔁',
        title: 'Passive Voice',
        description: 'Коли пасив звучить природно, а коли краще сказати активно. Карта форм, «битва» схожих конструкцій, тренажер і режим «Написати самому».',
        tags: ['Grammar', 'Passive'],
        status: 'ready'
    },
    {
        id: 'modal-verbs',
        file: 'data/topics/modal-verbs.js',
        icon: '🎚️',
        title: 'Modal Verbs',
        description: 'Шкала впевненості (must, might, can\'t have), обов\'язок і порада, ввічливі прохання. Карта, «битва», тренажер і «Написати самому».',
        tags: ['Grammar', 'Modals'],
        status: 'ready'
    },
    {
        id: 'articles',
        file: 'data/topics/articles.js',
        icon: '📰',
        title: 'Articles',
        description: 'a / an / the / без артикля: три питання, які ставить собі носій мови. Карта, «битва», тренажер і «Написати самому».',
        tags: ['Grammar', 'Articles'],
        status: 'ready'
    },
    {
        id: 'prepositions',
        icon: '📍',
        title: 'Prepositions',
        description: 'in / on / at для часу й місця, прийменники після дієслів і прикметників.',
        tags: ['Grammar'],
        status: 'planned'
    }
];
