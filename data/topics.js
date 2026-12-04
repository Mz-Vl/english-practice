/**
 * Topic registry. The home page builds its cards from this list,
 * and topic.html?id=<id> loads the matching data file.
 *
 * EP.TOPIC_GROUPS — sections of the home page, in display order.
 * Every registry entry belongs to one group (group: '<id>');
 * inside a group, topics are shown in registry order.
 *
 * status: 'ready'   — the topic is available
 *         'planned' — shown on the home page as "coming soon"
 */
EP.TOPIC_GROUPS = [
    { id: 'tenses', icon: '⏳', title: 'Часи', description: 'Теперішнє, минуле й майбутнє: коли який час звучить природно.' },
    { id: 'structures', icon: '🏗️', title: 'Конструкції речення', description: 'Умови, пасив, переказ чужих слів, інверсія, doing / to do і who / which.' },
    { id: 'small-words', icon: '🎯', title: 'Маленькі слова — великі помилки', description: 'Модальні дієслова, артиклі й прийменники.' },
    { id: 'vocabulary', icon: '🧠', title: 'Лексика й зв\'язність', description: 'Фразові дієслова, колокації та зв\'язки, щоб звучати природно й логічно.' },
    { id: 'my-words', icon: '📒', title: 'Мій словник', description: 'Слова з твого власного списку: з перекладом, поясненням, прикладами й тренуванням.' }
];

EP.TOPIC_REGISTRY = [
    // ---------- Tenses ----------
    {
        id: 'present-past',
        group: 'tenses',
        file: 'data/topics/present-past.js',
        icon: '⏱️',
        title: 'Present & Past Tenses',
        description: 'Simple vs Continuous у теперішньому й минулому: I work / I\'m working, I did / I was doing.',
        tags: ['Grammar', 'Tenses'],
        status: 'ready'
    },
    {
        id: 'perfect-tenses',
        group: 'tenses',
        file: 'data/topics/perfect-tenses.js',
        icon: '⏳',
        title: 'Perfect & Perfect Continuous',
        description: 'Карта часів на таймлайні, «битва» схожих часів і тренажер на реальних ситуаціях.',
        tags: ['Grammar', 'Tenses'],
        status: 'ready'
    },
    {
        id: 'future-forms',
        group: 'tenses',
        file: 'data/topics/future-forms.js',
        icon: '🔮',
        title: 'Future Forms',
        description: 'Як говорити про майбутнє: will, be going to, Present Continuous і Present Simple для розкладу.',
        tags: ['Grammar', 'Tenses'],
        status: 'ready'
    },

    // ---------- Sentence structures ----------
    {
        id: 'conditionals',
        group: 'structures',
        file: 'data/topics/conditionals.js',
        icon: '🔀',
        title: 'Conditionals',
        description: 'Zero, First, Second, Third та Mixed: карта умов, «битва» схожих форм і тренажер на 24 ситуаціях.',
        tags: ['Grammar', 'Conditionals'],
        status: 'ready'
    },
    {
        id: 'passive-voice',
        group: 'structures',
        file: 'data/topics/passive-voice.js',
        icon: '🔁',
        title: 'Passive Voice',
        description: 'Коли пасив звучить природно, а коли краще сказати активно. Карта форм, «битва» схожих конструкцій, тренажер і режим «Написати самому».',
        tags: ['Grammar', 'Passive'],
        status: 'ready'
    },
    {
        id: 'reported-speech',
        group: 'structures',
        file: 'data/topics/reported-speech.js',
        icon: '💬',
        title: 'Reported Speech',
        description: 'Як переказати чужі слова: He said he was busy, She asked if I could help, They told me to wait.',
        tags: ['Grammar'],
        status: 'ready'
    },
    {
        id: 'inversion',
        group: 'structures',
        file: 'data/topics/inversion.js',
        icon: '🔄',
        title: 'Inversion',
        description: 'Інверсія для емоційних і формальних речень: Never have I seen…, Not only… but also…, Had I known….',
        tags: ['Grammar', 'Advanced'],
        status: 'ready'
    },
    {
        id: 'gerund-infinitive',
        group: 'structures',
        file: 'data/topics/gerund-infinitive.js',
        icon: '🔧',
        title: 'Gerund & Infinitive',
        description: 'Doing чи to do: enjoy working, decide to leave, stop smoking vs stop to smoke.',
        tags: ['Grammar'],
        status: 'ready'
    },
    {
        id: 'relative-clauses',
        group: 'structures',
        file: 'data/topics/relative-clauses.js',
        icon: '🪢',
        title: 'Relative Clauses',
        description: 'who, which, that, whose і where: як з\'єднати два речення в одне — the bug that we found, the tester who…',
        tags: ['Grammar'],
        status: 'ready'
    },
    {
        id: 'questions',
        group: 'structures',
        icon: '❓',
        title: 'Questions & Word Order',
        description: 'Питання без помилок: Do you know where he is?, Who called you?, question tags — It works, doesn\'t it?',
        tags: ['Grammar'],
        status: 'planned'
    },

    // ---------- Small words ----------
    {
        id: 'modal-verbs',
        group: 'small-words',
        file: 'data/topics/modal-verbs.js',
        icon: '🎚️',
        title: 'Modal Verbs',
        description: 'Шкала впевненості (must, might, can\'t have), обов\'язок і порада, ввічливі прохання. Карта, «битва», тренажер і «Написати самому».',
        tags: ['Grammar', 'Modals'],
        status: 'ready'
    },
    {
        id: 'articles',
        group: 'small-words',
        file: 'data/topics/articles.js',
        icon: '📰',
        title: 'Articles',
        description: 'a / an / the / без артикля: три питання, які ставить собі носій мови. Карта, «битва», тренажер і «Написати самому».',
        tags: ['Grammar', 'Articles'],
        status: 'ready'
    },
    {
        id: 'prepositions',
        group: 'small-words',
        file: 'data/topics/prepositions.js',
        icon: '📍',
        title: 'Prepositions',
        description: 'in / on / at для часу й місця, for / since, by / until і прийменники після слів (depend on, good at). Карта, «битва», тренажер і «Написати самому».',
        tags: ['Grammar', 'Prepositions'],
        status: 'ready'
    },

    // ---------- Vocabulary & flow ----------
    {
        id: 'phrasal-verbs',
        group: 'vocabulary',
        file: 'data/topics/phrasal-verbs.js',
        icon: '🧩',
        title: 'Phrasal Verbs',
        description: 'Найуживаніші фразові дієслова для роботи й життя: figure out, set up, run into, put off.',
        tags: ['Vocabulary'],
        status: 'ready'
    },
    {
        id: 'collocations',
        group: 'vocabulary',
        file: 'data/topics/collocations.js',
        icon: '🤝',
        title: 'Collocations',
        description: 'Слова, які «дружать»: make a decision, do research, take a break, heavy traffic.',
        tags: ['Vocabulary'],
        status: 'ready'
    },
    {
        id: 'connectors',
        group: 'vocabulary',
        file: 'data/topics/connectors.js',
        icon: '🔗',
        title: 'Connectors',
        description: 'Слова-зв\'язки для логічного мовлення: however, therefore, although, despite, in addition.',
        tags: ['Writing'],
        status: 'ready'
    },

    // ---------- My vocabulary (data/topics/vocab-*.js, built by assets/js/core/vocab.js) ----------
    {
        id: 'vocab-qa',
        group: 'my-words',
        file: 'data/topics/vocab-qa.js',
        icon: '🐞',
        title: 'QA і процеси',
        description: 'file a defect, tackle, roadblock, flesh out, take ownership — слова для багів, релізів і командної роботи.',
        tags: ['Vocabulary'],
        status: 'ready'
    },
    {
        id: 'vocab-career',
        group: 'my-words',
        file: 'data/topics/vocab-career.js',
        icon: '💼',
        title: 'Кар\'єра й переговори',
        description: 'appraisal, pay hike, leverage, make my case, elevator pitch — співбесіди, зарплата й презентації.',
        tags: ['Vocabulary'],
        status: 'ready'
    },
    {
        id: 'vocab-society',
        group: 'my-words',
        file: 'data/topics/vocab-society.js',
        icon: '📰',
        title: 'Новини й суспільство',
        description: 'ballot, court, be fined, breach, blatant — слова з новин, статей і подкастів.',
        tags: ['Vocabulary'],
        status: 'ready'
    },
    {
        id: 'vocab-life',
        group: 'my-words',
        file: 'data/topics/vocab-life.js',
        icon: '🏔️',
        title: 'Почуття й пригоди',
        description: 'be fond of, engrossed, apprehension, treacherous, at dawn — емоції, характер і подорожі.',
        tags: ['Vocabulary'],
        status: 'ready'
    },
    {
        id: 'vocab-linkers',
        group: 'my-words',
        file: 'data/topics/vocab-linkers.js',
        icon: '🔗',
        title: 'Зв\'язки й формальні слова',
        description: 'therefore, albeit, notwithstanding, provided, due to — для листів і звітів.',
        tags: ['Vocabulary'],
        status: 'ready'
    }
];
