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
        icon: '🔀',
        title: 'Conditionals',
        description: 'Zero, First, Second, Third та Mixed — коли яку умову вживати в розмові.',
        tags: ['Grammar'],
        status: 'planned'
    }
];
