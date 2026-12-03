/**
 * Реєстр тем. Головна сторінка будує картки з цього списку,
 * а topic.html?id=<id> підвантажує відповідний файл даних.
 *
 * status: 'ready'   — тема доступна
 *         'planned' — показується на головній як «скоро»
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
