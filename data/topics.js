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
        icon: '🔁',
        title: 'Passive Voice',
        description: 'Коли пасив звучить природно, а коли краще сказати активно. Трансформація речень.',
        tags: ['Grammar'],
        status: 'planned'
    }
];
