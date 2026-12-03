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
        file: 'data/topics/prepositions.js',
        icon: '📍',
        title: 'Prepositions',
        description: 'in / on / at для часу й місця, for / since, by / until і прийменники після слів (depend on, good at). Карта, «битва», тренажер і «Написати самому».',
        tags: ['Grammar', 'Prepositions'],
        status: 'ready'
    },
    {
        id: 'phrasal-verbs',
        icon: '🧩',
        title: 'Phrasal Verbs',
        description: 'Найуживаніші фразові дієслова для роботи й життя: figure out, set up, run into, put off.',
        tags: ['Vocabulary'],
        status: 'ready',
        file: 'data/topics/phrasal-verbs.js'
    },
    {
        id: 'connectors',
        icon: '🔗',
        title: 'Connectors',
        description: 'Слова-зв\'язки для логічного мовлення: however, therefore, although, despite, in addition.',
        tags: ['Writing'],
        status: 'ready',
        file: 'data/topics/connectors.js'
    },
    {
        id: 'collocations',
        icon: '🤝',
        title: 'Collocations',
        description: 'Слова, які «дружать»: make a decision, do research, take a break, heavy traffic.',
        tags: ['Vocabulary'],
        status: 'ready',
        file: 'data/topics/collocations.js'
    },
    {
        id: 'present-past',
        icon: '⏱️',
        title: 'Present & Past Tenses',
        description: 'Simple vs Continuous у теперішньому й минулому: I work / I\'m working, I did / I was doing.',
        tags: ['Grammar', 'Tenses'],
        status: 'ready',
        file: 'data/topics/present-past.js'
    },
    {
        id: 'inversion',
        icon: '🔄',
        title: 'Inversion',
        description: 'Інверсія для емоційних і формальних речень: Never have I seen…, Not only… but also…, Had I known….',
        tags: ['Grammar', 'Advanced'],
        status: 'ready',
        file: 'data/topics/inversion.js'
    },
    {
        id: 'reported-speech',
        icon: '💬',
        title: 'Reported Speech',
        description: 'Як переказати чужі слова: He said he was busy, She asked if I could help, They told me to wait.',
        tags: ['Grammar'],
        status: 'ready',
        file: 'data/topics/reported-speech.js'
    },
    {
        id: 'future-forms',
        icon: '🔮',
        title: 'Future Forms',
        description: 'Як говорити про майбутнє: will, be going to, Present Continuous і Present Simple для розкладу.',
        tags: ['Grammar', 'Tenses'],
        status: 'ready',
        file: 'data/topics/future-forms.js'
    }
];
