# Уроки англійської

Статичний сайт на Angular 22: учні відкривають урок, читають правила й слова, виконують вправи та гортають флешкартки. Сайт сам перевіряє відповіді. Бекенду й акаунтів немає.

**Новий урок = новий JSON-файл + рядок в `index.json`. Код не змінюється.**

## Запуск

```bash
npm install
npm start          # http://localhost:4200
npm test           # unit-тести (vitest)
npm run build      # збірка в dist/english-app/browser
```

## Сторінки

| URL | Що показує |
|---|---|
| `/` | Три вкладки: «Граматика» (уроки `kind: "grammar"` і довідники), «Вокабуляр» (`/?kind=vocabulary`) та «Phrasal verbs» (`/?kind=phrasal`) |
| `/lesson/:id` | Перенаправляє на першу вкладку уроку: `grammar` для граматичного, `vocabulary` для словникового |
| `/lesson/:id/grammar` | `grammar.theory` (або теми `grammar.topics`, `?topic=<id>`) |
| `/lesson/:id/grammar-practice` | `grammar.practice` + «X з Y» + «Пройти ще раз» (або практика вибраної теми) |
| `/lesson/:id/phrases` | `phrases.theory` (або теми `phrases.topics`, `?topic=<id>`) — урок `kind: "phrasal"` |
| `/lesson/:id/phrases-practice` | Тести до фраз, так само з темами |
| `/lesson/:id/vocabulary` | Картки слів `vocabulary.words` + `vocabulary.notes` |
| `/lesson/:id/vocab-practice` | `vocabulary.practice` + підсумок |
| `/lesson/:id/flashcards` | Флешкартки зі слів (клік перевертає, ← / → також з клавіатури) |
| `/lesson/:id/homework` | `homework` — 10–15 завдань на повторення всього уроку. Вкладка «Homework» з'являється, лише якщо поле є в JSON |
| `/lesson/lesson-03…`, `/lesson/lesson-04…` | Старі адреси, перенаправляються на `grammar-01` і `grammar-02` |
| `/guide/:id` | Довідник з `public/guides/<id>.json` (напр. `/guide/stative-verbs`): теорія, потім «Перевір себе» |

Граматичний урок має лише вкладки «Граматика» і «Граматика: тести». Урок з фразами — «Фрази» і «Фрази: тести». Словниковий — «Вокабуляр», «Вокабуляр: тести» і «Флешкартки». Будь-який урок може мати ще й останню вкладку «Homework». Відкрити в уроці вкладку не свого типу не вийде: сайт перекине на першу.

## Як додати урок

Уроки бувають трьох типів, і нумерація в кожного своя:

| Тип | `kind` | Назва файлу та `id` | Що всередині |
|---|---|---|---|
| Граматика | `grammar` | `grammar-01`, `grammar-02`, … | лише `grammar` |
| Вокабуляр | `vocabulary` | `vocabulary-01`, … | лише `vocabulary` |
| Phrasal verbs | `phrasal` | `phrasal-01`, … | лише `phrases` — той самий формат, що й `grammar` (`topics`, `shared`) |

1. Створіть `public/lessons/grammar-03.json` (або `vocabulary-01.json`). Найпростіше скопіювати наявний урок і змінити його вміст.
   Перший рядок `"$schema": "./lesson.schema.json"` вмикає підказки й перевірку полів у VS Code.
2. Додайте рядок у `public/lessons/index.json` (у межах типу — за `number`):
   ```json
   { "id": "grammar-03", "kind": "grammar", "number": 3, "title": "Past Simple" }
   ```
3. Картинки покладіть у `public/images/`, аудіо в `public/audio/`. У JSON шляхи пишуться **без** `public/`, наприклад `"images/cat.png"` або `"audio/l4.mp3"`.
4. `id` має збігатися з назвою файлу без `.json`.

### Формат уроку

Граматичний урок:

```jsonc
{
  "$schema": "./lesson.schema.json",
  "id": "grammar-03",
  "kind": "grammar",
  "number": 3,
  "title": "Past Simple",
  "grammar": {
    "theory":   [ /* блоки */ ],
    "practice": [ /* блоки */ ]
  }
}
```

Словниковий урок:

```jsonc
{
  "$schema": "./lesson.schema.json",
  "id": "vocabulary-01",
  "kind": "vocabulary",
  "number": 1,
  "title": "Daily routine",
  "vocabulary": {
    "words": [
      { "en": "breakfast", "uk": "сніданок", "transcription": "/ˈbrekfəst/",
        "image": "images/breakfast.png", "example": "I have breakfast at 8." }
    ],
    "notes":    [ /* блоки, необов'язково */ ],
    "practice": [ /* блоки */ ]
  }
}
```

У слові обов'язкові лише `en` і `uk`.

### Кілька тем граматики в одному уроці

Якщо в уроці дві чи більше граматичних тем (наприклад, Present Simple і Present Continuous), замість `theory` / `practice` пишіть `topics`:

```jsonc
"grammar": {
  "topics": [
    {
      "id": "present-simple",            // латиниця, цифри, дефіс; потрапляє в URL
      "title": "Present Simple",         // напис на перемикачі
      "theory":   [ /* блоки */ ],
      "practice": [ /* блоки */ ]
    },
    {
      "id": "present-continuous",
      "title": "Present Continuous",
      "theory":   [ /* блоки */ ],
      "practice": [ /* блоки */ ]
    }
  ],
  "shared": {                            // необов'язково
    "title": "Simple чи Continuous",      // назва підвкладки зі спільними тестами
    "theory":   [ /* блоки */ ],
    "practice": [ /* блоки */ ]
  }
}
```

- На вкладках «Граматика» і «Граматика: тести» з'являється перемикач тем (вкладки з лінією під активною). Усі теми на одній сторінці: перемикання миттєве, а відповіді й підсумок «X з Y» кожної теми зберігаються.
- Вибрана тема записується в адресу, наприклад `/lesson/grammar-01/grammar?topic=present-continuous`. Таке посилання можна надіслати учневі, і при переході між двома вкладками граматики тема зберігається.
- `shared` — спільне для всіх тем:
  - `shared.theory` (наприклад, таблиця «Present Simple чи Present Continuous?» і типові помилки) стоїть на вкладці «Граматика» під обраною темою, хоч яку тему вибрано;
  - `shared.practice` — окрема підвкладка на «Граматика: тести» з назвою `shared.title` (адреса `?topic=shared`, тож id `shared` для власних тем не використовуйте).
- Повний приклад — у `public/lessons/grammar-01.json`.

### Типи блоків

| `type` | Поля | Поведінка |
|---|---|---|
| `heading` | `text` | Заголовок групи завдань одного формату англійською (Unscramble the letters, Correct the mistakes). Без картки й номера, у підсумок не входить. Інструкцію з питань під ним прибирають. |
| `theory` | `markdown`, `en?`, `image?` | `en` — той самий текст англійською: якщо він є хоч в одному блоці уроку, на вкладці теорії справа вгорі з'являється перемикач УКР / ENG (вибір запам'ятовується в браузері). Markdown → HTML. Новий рядок у JSON пишеться як `\n`. Підтримуються таблиці, **жирний**, ~~закреслений~~, `> цитата`, посилання `[текст](/guide/...)`, підказка при наведенні `<abbr title="переклад">фраза</abbr>`. |
| `choice` | `question`, `options[]`, `answer`, `explanation?` | `answer` — це **індекс** правильного варіанта, рахуючи з 0. Після кліку правильний варіант стає зеленим, хибний червоним. Повторна відповідь заблокована. |
| `input` | `question`, `answers[]`, `explanation?` | Можна вказати кілька правильних варіантів. Перевірка не залежить від регістру, зайвих пробілів, виду апострофа (’ \` → ') і фінальних `.` / `!`. Після помилки показується перший варіант з `answers`. Під заголовком **Translate into English** відповідь, якої немає в `answers`, ще перевіряє ШІ: `POST /api/grammar/quick-check` з `source` (питання), `phrases` (усі фрази уроку з теорії) і `answers`. Правильний переклад — поле зелене, відповідь зараховується. Частково правильний (зміст і фраза правильні, але є дрібна помилка поза фразою: артикль, -s, одруківка) — поле жовте, у підсумок не зараховується. Неправильний (інший зміст, не та фраза або помилка в самій фразі) — червоне. В обох випадках під правильною відповіддю — виправлений варіант учня й список помилок, як у `writing` (спільний компонент `app-check-result`). Без бекенду лишається звичайна перевірка за ключем. |
| `listening` | `audio`, `questions[]` | Плеєр `<audio controls>` + вкладені `choice` / `input`. Вкладені питання входять у підсумок. Рекомендований формат аудіо — mp3. У демо-уроках лежать `.wav`, згенеровані синтезатором мовлення; замініть їх власними записами. |
| `writing` | `question`, `phrase?`, `explanation?` | Вільне письмо: учень пише кілька речень, текст іде на `POST /api/grammar/quick-check` бекенду english-teacher, у відповідь показуються виправлений текст і помилки. Якщо у виправленому тексті немає `phrase`, з'являється підказка. `explanation` (зразок відповіді) показується після перевірки. У підсумок «X з Y» не входить. Локально потрібен запущений бекенд на `localhost:5280`: `ng serve` проксить на нього `/api` (`proxy.conf.json`). |

```json
{ "type": "choice", "question": "She ___ like milk.", "options": ["don't", "doesn't"], "answer": 1,
  "explanation": "**She** — he/she/it, тож у запереченні **doesn't**." }
{ "type": "input", "question": "They ___ (not/play) tennis.", "answers": ["don't play", "do not play"] }
{ "type": "listening", "audio": "audio/l2.mp3", "questions": [ { "type": "input", "question": "...", "answers": ["..."] } ] }
```

**Пояснення.** У `choice` та `input` можна додати `explanation` — коротко, чому відповідь саме така. Воно з'являється під завданням одразу після відповіді, хоч правильної, хоч ні. Підтримується **жирний** і *курсив*.

### Довідники

Довідник — окрема сторінка, не прив'язана до уроку (наприклад, Stative Verbs). Щоб додати:

1. Створіть `public/guides/<id>.json` за схемою `public/guides/guide.schema.json`: `id`, `title`, `subtitle?`, `theory[]`, `practice[]` (ті самі типи блоків, що й в уроках).
2. Додайте рядок у `public/guides/index.json` — довідник з'явиться на головній у секції «Довідники».

З теорії уроку на довідник можна послатися звичайним markdown-посиланням: `[Stative Verbs](/guide/stative-verbs)`. Посилання, що починаються з `/`, відкриваються без перезавантаження сторінки.

### Озвучка

Кнопка 🔊 використовує Web Speech API (`speechSynthesis`, en-GB, швидкість 0.9). Голос залежить від браузера й ОС; найкраще звучить у Chrome та Edge.

## Архітектура

```
src/app/
├── core/
│   ├── models/lesson.model.ts         типи Word, Block (discriminated union), Lesson, LessonMeta
│   ├── services/lesson.service.ts     getAll(), getById(id) через HttpClient
│   ├── services/speech.service.ts     speak(text)
│   ├── services/answer-checker.service.ts  normalize(), checkInput(), checkChoice()
│   └── utils/random.ts                shuffle(), pickRandom()
├── pages/
│   ├── home/                          вкладки Граматика / Вокабуляр + список уроків
│   └── lesson/
│       ├── lesson-layout/             заголовок + вкладки + <router-outlet>, providers: [LessonStore]
│       ├── lesson.store.ts            lesson / loading / error у signals (свій екземпляр на кожен урок)
│       ├── lesson-tabs.ts             вкладки для кожного kind { path, label }
│       └── tabs/                      grammar-theory, practice (спільна для граматики й вокабуляру),
│                                      vocab-theory, flashcards
├── blocks/                            block-list + theory / choice / input / listening / writing
└── shared/                            word-card, flashcard, score-summary, speak-button
```

- Дані передаються вниз через `input()`, події йдуть вгору через `output()`. JSON лише читається.
- `LessonLayout` отримує `:id` як input (`withComponentInputBinding`) і викликає `store.load(id)` щоразу, коли `id` змінюється.
- Блок-компоненти нічого не знають про урок. Вони отримують `block` і віддають `answered: boolean`.
- `block-list` — **єдине місце**, де `type` зіставляється з компонентом. Він рахує `correct / total` і на «Пройти ще раз» створює блоки заново, бо `@for` відстежує нові об'єкти-обгортки.
- `listening` отримує свої вкладені питання як рекурсивний `<app-block-list>` через `<ng-content>`, тому зіставлення типів лишається в одному місці.
- Обидві вкладки з тестами реалізовані одним компонентом `PracticeTab`. Розділ задається через `data: { section }` у роуті.

## Як додати новий тип вправи

Приклад: тип `order`, де треба розставити слова в правильному порядку.

1. **Модель.** У `src/app/core/models/lesson.model.ts` додайте варіант до `Block`:
   ```ts
   | { type: 'order'; words: string[]; answer: string }
   ```
   Якщо вправа перевіряється, додайте `case 'order':` у `countGradable()`. TypeScript сам підкаже всі місця, де `switch` по `type` став неповним.
2. **Компонент.** Створіть `src/app/blocks/order-block/order-block.ts`:
   ```ts
   readonly block = input.required<BlockOf<'order'>>();
   readonly answered = output<boolean>();
   ```
   Стан відповіді зберігайте в `signal` всередині блока. Для перевірки використовуйте `AnswerCheckerService`.
3. **block-list.** Додайте компонент в `imports` і один `@case` у `block-list.html`:
   ```html
   @case ('order') { <app-order-block [block]="b" (answered)="onAnswered($event)" /> }
   ```
4. **Схема.** У `public/lessons/lesson.schema.json` допишіть `"order"` в `enum` поля `type`, додайте гілку `if/then` у `block.allOf` і визначення в `definitions`.

Решту коду (вкладки, підсумок, повторення) змінювати не треба.

## Деплой: GitHub Pages

Сайт публікується на `https://<логін>.github.io/<назва-репо>/` через `.github/workflows/deploy-pages.yml`. Кожен push у `main` проганяє тести, збирає сайт і публікує його.

1. Створіть репозиторій на GitHub і запуште проєкт:
   ```bash
   git init && git add . && git commit -m "Initial commit"
   git branch -M main
   git remote add origin <url> && git push -u origin main
   ```
   На безкоштовному акаунті GitHub Pages працює лише з **публічним** репозиторієм. Для приватного потрібен GitHub Pro (для студентів безкоштовний у GitHub Student Developer Pack).
2. У репозиторії: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. На вкладці **Actions** відкрийте «Deploy to GitHub Pages» → **Run workflow** (або зробіть будь-який push). Адреса сайту з'явиться в **Settings → Pages** і в підсумку запуску.

Як це влаштовано:

- Сайт живе в підпапці `/<назва-репо>/`. Workflow бере її з `actions/configure-pages` і збирає з `--base-href "/<назва-репо>/"`. Тому всі шляхи в JSON пишіть **відносно** (`images/cat.png`, `audio/l4.mp3`), а посилання на сторінки сайту в markdown — від кореня (`/guide/stative-verbs`): base href до них додається автоматично.
- GitHub Pages не вміє переписувати адреси на `index.html`, тому після збірки `index.html` копіюється в `404.html`. Пряме посилання на урок чи F5 відкривають застосунок, а він показує потрібну сторінку. Технічно така сторінка приходить зі статусом 404, але учень цього не бачить.
