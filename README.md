# English Practice

Особистий тренажер англійської для щоденної практики: не просто «знати правило», а розуміти, **коли** його вживати в живій розмові.

🌐 **Сайт:** https://mz-vl.github.io/english-practice/

## 🔥 Щоденна практика
`daily.html` — 12 питань з усіх тем за один підхід (5–7 хвилин):
1. спершу питання, які **пора повторити** (spaced repetition, «коробки Лейтнера»): правильна відповідь відсуває наступне повторення на 1 → 1 → 3 → 7 → 14 → 30 днів, помилка повертає питання на завтра;
2. потім **нові** питання, по черзі з кожної теми;
3. якщо все повторено — ті, чиє повторення найближче.

Ціль — **10 відповідей на день**; дні з виконаною ціллю складаються в **серію**. Відповіді в тренажері кожної теми теж зараховуються. Питання вважається **засвоєним**, коли інтервал повторення ≥ 7 днів.

Прогрес зберігається в `localStorage` цього браузера. Для перенесення на інший пристрій — «💾 Прогрес і резервна копія» → експорт/імпорт JSON.

## Теми
| Тема | Статус | Що всередині |
|---|---|---|
| Perfect & Perfect Continuous | ✅ | Карта часів на таймлайні, «Битва часів» (5 пар), тренажер (24 ситуації) |
| Conditionals | ✅ | Карта умов (6 типів, «умова → результат»), «Битва умов» (6 пар), тренажер (24 ситуації) |
| Passive Voice | ✅ | Карта форм (9 конструкцій), «Битва форм» (6 пар), тренажер (24 ситуації), ✍️ «Написати самому» (18 завдань) |
| Modal Verbs | 🔜 | — |

## Структура проєкту
```
index.html                    ← головна: картка щоденної практики + список тем із прогресом
daily.html                    ← щоденна практика (daily mix)
topic.html                    ← сторінка теми: topic.html?id=<id>#<вкладка>
assets/
  css/app.css                 ← власні стилі (анімації, резерв для .hidden)
  js/core/app.js              ← ядро: EP-namespace, реєстри, тема, утиліти, шапка
  js/core/progress.js         ← прогрес: spaced repetition, серія, черга daily mix, localStorage
  js/core/tailwind-config.js  ← конфіг Tailwind CDN
  js/modules/                 ← типи вкладок (рушій), спільні для всіх тем
    timeline.js               ←   🗺️ візуальна карта + SVG-таймлайн з покроковою анімацією
    overview.js               ←   🧭 картки типів у колонках + детальний розбір (Conditionals)
    versus.js                 ←   ⚔️ порівняння пар
    trainer.js                ←   🎯 тренажер із вибором варіанта
    write.js                  ←   ✍️ «Написати самому»: вписати відповідь з клавіатури
  js/pages/                   ← логіка сторінок (home-page.js, topic-page.js, daily-page.js)
data/
  topics.js                   ← реєстр тем (що показувати на головній)
  topics/<id>.js              ← КОНТЕНТ теми (тільки дані, без логіки)
```

**Принцип:** логіка (модулі) і контент (дані) розділені. Нова тема — це новий файл даних, код модулів не змінюється.

## Як додати нову тему
1. Скопіюй `data/topics/perfect-tenses.js` → `data/topics/<нова-тема>.js` і заміни дані.
   - У `modules` вкажи, які вкладки потрібні, наприклад `['versus', 'trainer']`.
   - Для кожного модуля додай однойменний ключ із даними (`versus: {...}`, `trainer: {...}`).
2. Додай запис у `data/topics.js` зі `status: 'ready'` і шляхом `file`.
3. Відкрий `topic.html?id=<нова-тема>`.

Для вкладки «✍️ Написати самому» додай `'write'` у `modules` і ключ `write: { tasks: [...] }` (приклад — `data/topics/passive-voice.js`). `id` завдань — рядки на кшталт `'w1'`, щоб не збігатися з `id` питань тренажера: прогрес у них спільний. Перевірка відповіді не зважає на регістр, пробіли, крапки і скорочення (*hasn't* = *has not*); усі прийнятні варіанти перелічи в `answers`.

Якщо темі потрібен новий тип вкладки (наприклад, «переклад з української»), створи модуль у `assets/js/modules/`, зареєструй його через `EP.registerModule('<id>', { tabLabel, render(container, data) })` і підключи скрипт у `topic.html`.

## Локальний запуск
Збірка не потрібна: відкрий `index.html` у браузері (працює навіть через `file://`) або запусти `npm run serve` → http://localhost:4173

## Тести
[![Tests](https://github.com/Mz-Vl/english-practice/actions/workflows/tests.yml/badge.svg)](https://github.com/Mz-Vl/english-practice/actions/workflows/tests.yml)

Playwright, TypeScript, патерн Page Object. Запускаються в GitHub Actions на кожен PR і push у `main`.

```
tests/
  content/topics.spec.ts   ← перевірка даних тем без браузера (ID, індекси відповідей, ___, фільтри)
  unit/progress.spec.ts    ← логіка прогресу в Node: інтервали, серія, черга, імпорт/експорт
  unit/write.spec.ts       ← перевірка введених відповідей: регістр, скорочення, підсвітка слів
  e2e/*.spec.ts            ← сценарії в браузері: головна, навігація, карта, битва, тренажер, «написати самому», тема, daily mix
  pages/                   ← Page Objects (HomePage, TopicPage, DailyPage)
  helpers/data.ts          ← реєстр і дані тем у Node: тести будуються з даних
  fixtures.ts              ← спільні фікстури + авто-перевірка, що на сторінці немає JS-помилок
```

Проєкти: `content`, `unit`, `desktop-chrome`, `mobile-chrome` (Pixel 7).

Тести daily mix фіксують «сьогодні» через `page.clock.setFixedTime`, тож дати повторень і серії детерміновані.

```bash
npm install
npx playwright install chromium
npm test                              # усі тести
npx playwright test --project=content # тільки перевірка даних (секунда)
npm run test:ui                       # інтерактивний режим
npm run report                        # HTML-звіт останнього запуску
```

Ключові елементи мають атрибути `data-testid` (`tab-trainer`, `option-0`, `quiz-summary`, …), а вкладки адресуються через хеш (`#trainer`).

Без інтернету (CDN Tailwind недоступний) можна підставити локально зібраний CSS: `TAILWIND_CSS_FILE=/path/to/tailwind.css npm test`.

## Плани
- [x] Рефакторинг у структуру «рушій + теми»
- [x] Playwright-тести + GitHub Actions
- [x] Daily mix: щоденна сесія з усіх тем + spaced repetition помилок
- [x] Збереження прогресу та серії днів
- [ ] Практика мовлення: переклад з української, speaking-промпти
- [x] Conditionals
- [x] Passive Voice + режим «Написати самому»
- [ ] Modal Verbs, Collocations, Phrasal Verbs та інші теми
