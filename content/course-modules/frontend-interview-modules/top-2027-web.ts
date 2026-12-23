import type { SlideDef } from "../types";
import { question } from "./quiz";

/** Questions 70–76 of the 2027 list: the browser and HTTP. */
export const top2027HttpQuiz: SlideDef = {
  kind: "quiz",
  slug: "top-2027-http-quiz",
  title: { en: "The browser and HTTP", uk: "Браузер і HTTP" },
  questions: [
    question(
      "url-to-page",
      ["Which order best describes what happens after you type a URL and press Enter?", "Який порядок найкраще описує, що відбувається після введення URL і натискання Enter?"],
      [
        ["The browser paints the page, then asks DNS for the IP address", "Браузер малює сторінку, а потім питає в DNS IP-адресу"],
        ["DNS lookup, connection and TLS, request, response, rendering", "Пошук DNS, з'єднання й TLS, запит, відповідь, рендеринг"],
        ["The server sends a ready-made screenshot of the page", "Сервер надсилає готовий знімок сторінки"],
        ["The browser downloads every file of the site, then shows the home page", "Браузер завантажує всі файли сайту, а потім показує головну сторінку"],
      ],
      "b",
      [
          "Check the caches → resolve the domain with DNS → open a connection (TCP or QUIC) and do the TLS handshake → send the HTTP request → get the response → parse HTML into the DOM and CSS into the CSSOM, load subresources → layout, paint and composite",
          "Перевірити кеші → знайти IP домену через DNS → відкрити з'єднання (TCP чи QUIC) і виконати TLS-рукостискання → надіслати HTTP-запит → отримати відповідь → розібрати HTML у DOM, а CSS у CSSOM, завантажити підресурси → layout, paint і composite",
        ],
    ),
    question(
      "http-message",
      ["Which statements about the structure of HTTP messages are true?", "Які твердження про структуру HTTP-повідомлень правильні?"],
      [
        ["A `GET` request must always have a body", "`GET`-запит завжди мусить мати тіло"],
        ["A request has a start line (method, path, version), headers, an empty line and an optional body", "Запит має стартовий рядок (метод, шлях, версія), заголовки, порожній рядок і необов'язкове тіло"],
        ["A response has a status line (version, status code, reason), headers and an optional body", "Відповідь має рядок статусу (версія, код статусу, пояснення), заголовки й необов'язкове тіло"],
        ["In HTTP/2 and HTTP/3 the same parts travel as binary frames, with headers compressed", "У HTTP/2 і HTTP/3 ті самі частини передаються бінарними фреймами зі стиснутими заголовками"],
      ],
      ["b", "c", "d"],
    ),
    question(
      "401-vs-403",
      ["How do the statuses 401 and 403 differ?", "Чим відрізняються статуси 401 і 403?"],
      [
        ["They are the same", "Вони однакові"],
        ["401: who are you? 403: you may not", "401: хто ви? 403: вам не можна"],
        ["401 is a server error, 403 a client error", "401 — помилка сервера, 403 — помилка клієнта"],
        ["403 means the page doesn't exist", "403 означає, що сторінки не існує"],
      ],
      "b",
      ["401: the server doesn't know who you are (no or invalid credentials), so sign in; 403: the server knows who you are, but you have no permission, so signing in again won't help", "401: сервер не знає, хто ви (немає облікових даних або вони недійсні), тож треба увійти; 403: сервер знає, хто ви, але у вас немає прав, тож повторний вхід не допоможе"],
    ),
    question(
      "http-headers",
      ["Which pairs of a header and its purpose are correct?", "Які пари «заголовок — призначення» правильні?"],
      [
        ["`Set-Cookie`: the server asks the browser to store a cookie", "`Set-Cookie`: сервер просить браузер зберегти cookie"],
        ["`Accept`: the server tells the client which methods it accepts", "`Accept`: сервер повідомляє клієнту, які методи він приймає"],
        ["`Content-Type`: the format of the body, such as `application/json`", "`Content-Type`: формат тіла, як-от `application/json`"],
        ["`Authorization`: credentials such as `Bearer <token>`", "`Authorization`: облікові дані, як-от `Bearer <token>`"],
      ],
      ["a", "c", "d"],
    ),
    question(
      "dns",
      ["How is a domain name such as `shop.example.com` resolved?", "Як знаходять IP для доменного імені, як-от `shop.example.com`?"],
      [
        ["The browser asks the website itself for its IP", "Браузер питає IP у самого сайту"],
        ["A resolver asks root, `.com` and authoritative servers", "Резолвер питає кореневий, `.com` і авторитетний сервери"],
        ["DNS works only over HTTPS", "DNS працює лише через HTTPS"],
        ["Each domain has a fixed IP built into the browser", "Кожен домен має фіксовану IP, вбудовану в браузер"],
      ],
      "b",
      [
          "The browser, the OS and a recursive resolver check their caches; on a miss the resolver asks a root server, then the `.com` server, then the domain's authoritative server, which returns the record (A, AAAA or CNAME); answers are cached for their TTL",
          "Браузер, ОС і рекурсивний резолвер перевіряють свої кеші; якщо там порожньо, резолвер питає кореневий сервер, потім сервер зони `.com`, потім авторитетний сервер домену, який повертає запис (A, AAAA чи CNAME); відповіді кешуються на час їхнього TTL",
        ],
    ),
    question(
      "cdn",
      ["Which statements about a CDN are true?", "Які твердження про CDN правильні?"],
      [
        ["It is a network of servers around the world that serves cached content from the location nearest to the user", "Це мережа серверів по всьому світу, що віддає кешований вміст із найближчої до користувача точки"],
        ["It lowers latency and takes load off the origin server, and often protects against DDoS", "Вона зменшує затримку й знімає навантаження з основного сервера, а часто ще й захищає від DDoS"],
        ["Files with a content hash in the name (`app.3f9a1c.js`) can be cached for a long time, because a new version gets a new name", "Файли з хешем вмісту в назві (`app.3f9a1c.js`) можна кешувати надовго, бо нова версія отримує нову назву"],
        ["A CDN can only serve images", "CDN може віддавати лише зображення"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "cache-control-etag",
      ["Which statements about `Cache-Control`, `ETag` and `Last-Modified` are true?", "Які твердження про `Cache-Control`, `ETag` і `Last-Modified` правильні?"],
      [
        ["`ETag` is a version id; the browser sends it back in `If-None-Match` and gets `304 Not Modified` if nothing changed", "`ETag` — ідентифікатор версії; браузер надсилає його в `If-None-Match` і отримує `304 Not Modified`, якщо нічого не змінилося"],
        ["`Last-Modified` works the same way with `If-Modified-Since`, but only to the second, so `ETag` is more precise", "`Last-Modified` працює так само з `If-Modified-Since`, але лише з точністю до секунди, тож `ETag` точніший"],
        ["`no-cache` means the response must never be stored", "`no-cache` означає, що відповідь ніколи не можна зберігати"],
        ["`Cache-Control` sets the policy: whether and where to cache, and for how long the copy stays fresh (`max-age`, `no-cache`, `no-store`, `private`)", "`Cache-Control` задає політику: чи й де кешувати та скільки копія лишається свіжою (`max-age`, `no-cache`, `no-store`, `private`)"],
      ],
      ["a", "b", "d"],
    ),
  ],
};

/** Questions 77–82 of the 2027 list: performance and architecture. */
export const top2027ArchitectureQuiz: SlideDef = {
  kind: "quiz",
  slug: "top-2027-architecture-quiz",
  title: { en: "Performance and architecture", uk: "Продуктивність і архітектура" },
  questions: [
    question(
      "bundle-size",
      ["Which steps reduce the size of a JavaScript bundle?", "Які кроки зменшують розмір JavaScript-бандла?"],
      [
        ["Split code by route and load heavy, rarely used parts with `import()`", "Розбити код за маршрутами й вантажити важкі та рідко потрібні частини через `import()`"],
        ["Replace heavy dependencies (for example a big date library with `Intl` or a smaller one), and drop polyfills that your target browsers don't need", "Замінити важкі залежності (наприклад, велику бібліотеку для дат на `Intl` чи меншу) і прибрати поліфіли, непотрібні вашим цільовим браузерам"],
        ["Move all CSS into JavaScript strings", "Перенести весь CSS у рядки JavaScript"],
        ["Look at what is inside with a bundle analyzer before changing anything", "Подивитися, що всередині, аналізатором бандла, перш ніж щось змінювати"],
      ],
      ["a", "b", "d"],
    ),
    question(
      "dependency-injection",
      ["What is dependency injection, and where do you see it on the frontend?", "Що таке впровадження залежностей і де воно трапляється у фронтенді?"],
      [
        ["Installing npm packages", "Встановлення npm-пакетів"],
        ["A module receives its dependencies from outside", "Модуль отримує свої залежності ззовні"],
        ["Injecting scripts into the page with `<script>`", "Вставлення скриптів на сторінку через `<script>`"],
        ["A kind of SQL injection", "Різновид SQL-ін'єкції"],
      ],
      "b",
      [
          "A module receives its dependencies from outside instead of creating them, for example an API client passed in or provided through React Context or Angular's injector; this makes code easy to test and swap",
          "Модуль отримує залежності ззовні, а не створює їх сам, наприклад API-клієнт, переданий параметром або наданий через React Context чи інжектор Angular; так код легко тестувати й замінювати",
        ],
    ),
    question(
      "separation-of-concerns",
      ["Which example follows separation of concerns best?", "Який приклад найкраще відповідає принципу розділення відповідальності?"],
      [
        ["API calls, business rules and rendering live in separate parts", "Виклики API, бізнес-правила й рендеринг живуть окремо"],
        ["All code sits in one file so it is easy to find", "Увесь код в одному файлі, щоб його легко було знайти"],
        ["Files are split only by type: all components in one folder, all styles in another", "Файли розділені лише за типом: усі компоненти в одній теці, усі стилі в іншій"],
        ["One component fetches data, validates forms, formats prices and renders the page", "Один компонент завантажує дані, перевіряє форми, форматує ціни й рендерить сторінку"],
      ],
      "a",
      [
          "Data access sits in an API module, business rules in plain functions or hooks, and components only render and handle UI events",
          "Доступ до даних — в API-модулі, бізнес-правила — у звичайних функціях чи хуках, а компоненти лише рендерять і обробляють події UI",
        ],
    ),
    question(
      "feature-sliced-design",
      ["Which statements about Feature-Sliced Design (FSD) are true?", "Які твердження про Feature-Sliced Design (FSD) правильні?"],
      [
        ["It forbids using React", "Він забороняє використовувати React"],
        ["It splits code into layers: `app`, `pages`, `widgets`, `features`, `entities`, `shared`", "Він ділить код на шари: `app`, `pages`, `widgets`, `features`, `entities`, `shared`"],
        ["A module may import only from layers below it, and other code uses a slice only through its public API (`index.ts`)", "Модуль може імпортувати лише з шарів нижче, а інший код користується слайсом лише через його публічний API (`index.ts`)"],
        ["Its costs: a learning curve, debates about whether something is a feature or an entity, and overhead in small projects", "Його ціна: крива навчання, суперечки, чи щось є feature, чи entity, і зайві накладні витрати в малих проєктах"],
      ],
      ["b", "c", "d"],
    ),
    question(
      "api-layer",
      ["How do you organize work with the API in a large app?", "Як організувати роботу з API у великому застосунку?"],
      [
        ["Call the database directly from the browser", "Звертатися до бази даних прямо з браузера"],
        ["Every component calls `fetch` with its own URL and error handling", "Кожен компонент викликає `fetch` зі своєю URL і своєю обробкою помилок"],
        ["One HTTP client with interceptors for the token, errors and retries", "Один HTTP-клієнт з інтерсепторами для токена, помилок і повторів"],
        ["Store every response in `localStorage` and never refetch", "Зберігати кожну відповідь у `localStorage` і ніколи не запитувати повторно"],
      ],
      "c",
      [
          "One HTTP client with interceptors for the token, errors and retries; typed endpoint functions (ideally generated from OpenAPI); a server-state library such as TanStack Query for caching and loading states; DTOs mapped to the app's own types",
          "Один HTTP-клієнт з інтерсепторами для токена, помилок і повторів; типізовані функції ендпоінтів (в ідеалі згенеровані з OpenAPI); бібліотека для серверного стану, як-от TanStack Query, для кешування й станів завантаження; DTO перетворюються на власні типи застосунку",
        ],
    ),
    question(
      "circular-dependencies",
      ["Which steps help avoid circular dependencies between modules?", "Які кроки допомагають уникати циклічних залежностей між модулями?"],
      [
        ["Enforce one direction of imports between layers, and avoid barrel files that re-export everything", "Дотримуватися одного напрямку імпортів між шарами й уникати barrel-файлів, що реекспортують усе"],
        ["Wrap every import in `setTimeout`", "Обгортати кожен імпорт у `setTimeout`"],
        ["Detect them with tools such as `madge` or the `import/no-cycle` lint rule", "Виявляти їх інструментами, як-от `madge` чи правило лінтера `import/no-cycle`"],
        ["Move the code both modules need into a lower-level shared module", "Перенести код, потрібний обом модулям, у спільний модуль нижчого рівня"],
      ],
      ["a", "c", "d"],
    ),
  ],
};

/** Questions 83–92 of the 2027 list: Git, CI/CD and testing. */
export const top2027GitTestingQuiz: SlideDef = {
  kind: "quiz",
  slug: "top-2027-git-testing-quiz",
  title: { en: "Git, CI/CD and testing", uk: "Git, CI/CD і тестування" },
  questions: [
    question(
      "cherry-pick",
      ["What does `git cherry-pick a1b2c3d` do?", "Що робить `git cherry-pick a1b2c3d`?"],
      [
        ["Merges the whole branch that contains the commit", "Зливає всю гілку, що містить цей коміт"],
        ["Moves `HEAD` to that commit", "Переміщує `HEAD` на цей коміт"],
        ["Deletes that commit from history", "Видаляє цей коміт з історії"],
        ["Applies that commit to the current branch", "Застосовує цей коміт до поточної гілки"],
      ],
      "d",
      [
          "Applies the changes of that commit on top of the current branch as a new commit with a new hash, for example to bring a hotfix into a release branch",
          "Застосовує зміни цього коміту поверх поточної гілки як новий коміт із новим хешем, наприклад щоб перенести хотфікс у релізну гілку",
        ],
    ),
    question(
      "fetch-vs-pull",
      ["How does `git fetch` differ from `git pull`?", "Чим `git fetch` відрізняється від `git pull`?"],
      [
        ["`pull` only downloads tags", "`pull` завантажує лише теги"],
        ["They are the same", "Вони однакові"],
        ["`fetch` doesn't touch your branch", "`fetch` не чіпає вашу гілку"],
        ["`fetch` uploads your commits", "`fetch` вивантажує ваші коміти"],
      ],
      "c",
      [
          "`fetch` downloads new commits and updates remote-tracking branches (`origin/main`) without touching your branch; `pull` is `fetch` followed by a merge (or a rebase with `--rebase`) into the current branch",
          "`fetch` завантажує нові коміти й оновлює гілки відстеження (`origin/main`), не чіпаючи вашу гілку; `pull` — це `fetch`, після якого йде злиття (або rebase з `--rebase`) у поточну гілку",
        ],
    ),
    question(
      "ci-cd",
      ["Which statements about CI, continuous delivery and continuous deployment are true?", "Які твердження про CI, continuous delivery і continuous deployment правильні?"],
      [
        ["Continuous deployment means deploying once a quarter", "Continuous deployment означає деплой раз на квартал"],
        ["Continuous integration: everyone merges small changes often, and each change is built and tested automatically", "Continuous integration: усі часто зливають малі зміни, і кожну зміну автоматично збирають і тестують"],
        ["Continuous delivery: every change that passes the pipeline is ready to release, but going to production is a manual decision", "Continuous delivery: кожна зміна, що пройшла конвеєр, готова до релізу, але вихід у продакшен — ручне рішення"],
        ["Continuous deployment: every change that passes the pipeline goes to production automatically", "Continuous deployment: кожна зміна, що пройшла конвеєр, автоматично потрапляє в продакшен"],
      ],
      ["b", "c", "d"],
    ),
    question(
      "after-pull-request",
      ["What usually happens after you open a pull request?", "Що зазвичай відбувається після створення pull request?"],
      [
        ["The code goes to production immediately, before anyone looks at it", "Код одразу йде в продакшен, ще до того, як хтось на нього подивиться"],
        ["CI runs the checks: lint, type check, tests and a build, sometimes a preview deployment", "CI запускає перевірки: лінтер, перевірку типів, тести та збирання, іноді деплой прев'ю"],
        ["Reviewers leave comments, you answer and push fixes, and branch protection requires approvals and green checks", "Рев'юери залишають коментарі, ви відповідаєте й надсилаєте виправлення, а захист гілки вимагає схвалень і зелених перевірок"],
        ["The branch is merged (merge, squash or rebase), and the pipeline deploys the result", "Гілку зливають (merge, squash чи rebase), і конвеєр деплоїть результат"],
      ],
      ["b", "c", "d"],
    ),
    question(
      "jest-vs-vitest",
      ["How does Vitest differ from Jest?", "Чим Vitest відрізняється від Jest?"],
      [
        ["Vitest reuses the Vite config and transforms", "Vitest використовує конфігурацію й перетворення Vite"],
        ["Jest runs tests in a real browser, Vitest doesn't run them at all", "Jest запускає тести в справжньому браузері, а Vitest не запускає їх узагалі"],
        ["They use completely different assertion syntax", "Вони мають зовсім різний синтаксис перевірок"],
        ["Vitest can't test React components", "Vitest не вміє тестувати React-компоненти"],
      ],
      "a",
      [
          "Vitest reuses the Vite config and transforms, so TypeScript and ES modules work without extra setup and watch mode is fast; its API is close to Jest's (`vi.fn()` instead of `jest.fn()`), while Jest is older, with a bigger ecosystem",
          "Vitest використовує конфігурацію й перетворення Vite, тож TypeScript і ES-модулі працюють без додаткових налаштувань, а режим спостереження швидкий; його API близький до Jest (`vi.fn()` замість `jest.fn()`), а Jest старший і має більшу екосистему",
        ],
    ),
    question(
      "playwright-vs-cypress",
      ["Which statements about Playwright and Cypress are true?", "Які твердження про Playwright і Cypress правильні?"],
      [
        ["Both are end-to-end testing tools that drive a real browser", "Обидва — інструменти end-to-end тестування, що керують справжнім браузером"],
        ["Playwright controls Chromium, Firefox and WebKit from outside, handles several tabs and origins, and runs tests in parallel for free", "Playwright керує Chromium, Firefox і WebKit ззовні, працює з кількома вкладками й доменами та безкоштовно запускає тести паралельно"],
        ["Cypress runs inside the browser next to the app and has an interactive runner with time travel through the steps", "Cypress працює всередині браузера поруч із застосунком і має інтерактивний runner із «подорожжю в часі» між кроками"],
        ["Both are unit testing libraries for pure functions", "Обидва — бібліотеки юніт-тестування для чистих функцій"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "mock-vs-stub",
      ["How does a mock differ from a stub?", "Чим мок відрізняється від стабу?"],
      [
        ["They are the same thing", "Це одне й те саме"],
        ["A mock also checks how it was called", "Mock ще й перевіряє, як його викликали"],
        ["A mock is a real database, a stub a fake one", "Мок — справжня база даних, а стаб — фальшива"],
        ["Stubs are used only in end-to-end tests", "Стаби використовують лише в end-to-end тестах"],
      ],
      "b",
      [
          "A stub returns prepared answers so the code under test can run (you check the result); a mock also records calls so the test can check how it was used, such as `expect(send).toHaveBeenCalledWith(...)`",
          "Стаб повертає заготовлені відповіді, щоб код під тестом міг виконатися (ви перевіряєте результат); мок ще й записує виклики, щоб тест міг перевірити, як ним користувалися, як-от `expect(send).toHaveBeenCalledWith(...)`",
        ],
    ),
    question(
      "snapshot-testing",
      ["Which statements about snapshot testing are true?", "Які твердження про snapshot-тестування правильні?"],
      [
        ["The first run saves the serialized output, and later runs fail if it changes", "Перший запуск зберігає серіалізований результат, а наступні падають, якщо він змінився"],
        ["Large snapshots tend to be updated without reading, so they stop catching bugs", "Великі знімки зазвичай оновлюють, не читаючи, тож вони перестають ловити баги"],
        ["Small, focused snapshots (for example `toMatchInlineSnapshot`) work better than snapshots of whole pages", "Малі, сфокусовані знімки (наприклад, `toMatchInlineSnapshot`) працюють краще, ніж знімки цілих сторінок"],
        ["A passing snapshot proves the UI is correct", "Знімок, що пройшов, доводить, що UI правильний"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "code-coverage",
      ["What does code coverage tell you?", "Що показує покриття коду тестами?"],
      [
        ["Which code ran during the tests", "Який код виконався під час тестів"],
        ["How many users use each feature", "Скільки користувачів користуються кожною функцією"],
        ["How fast the tests run", "Як швидко виконуються тести"],
        ["That the code has no bugs", "Що в коді немає багів"],
      ],
      "a",
      [
          "Which lines, branches and functions ran during the tests; low coverage shows untested code, but high coverage doesn't prove the tests check anything, so 100% isn't a goal in itself",
          "Які рядки, гілки та функції виконалися під час тестів; низьке покриття показує неперевірений код, але високе не доводить, що тести щось перевіряють, тож 100% — не самоціль",
        ],
    ),
    question(
      "bdd-vs-tdd",
      ["How does BDD differ from TDD?", "Чим BDD відрізняється від TDD?"],
      [
        ["BDD forbids unit tests", "BDD забороняє юніт-тести"],
        ["They are two names for the same thing", "Це дві назви одного й того самого"],
        ["BDD means writing tests after the release", "BDD означає писати тести після релізу"],
        ["BDD describes behavior in business language", "BDD описує поведінку мовою бізнесу"],
      ],
      "d",
      [
          "TDD is a developer's red–green–refactor loop around small units; BDD describes the expected behavior in business language (Given / When / Then) that the team agrees on, and those scenarios become tests",
          "TDD — це цикл розробника «червоний — зелений — рефакторинг» навколо малих модулів; BDD описує очікувану поведінку бізнес-мовою (Given / When / Then), про яку домовляється команда, і ці сценарії стають тестами",
        ],
    ),
  ],
};

/** Questions 93–100 of the 2027 list: coding tasks. */
export const top2027TasksQuiz: SlideDef = {
  kind: "quiz",
  slug: "top-2027-tasks-quiz",
  title: { en: "Coding tasks", uk: "Задачі на код" },
  questions: [
    question(
      "debounce-throttle-impl",
      [
        "```js\nfunction debounce(fn, ms) {\n  let timer;\n  return function (...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn.apply(this, args), ms);\n  };\n}\n```\n\nWhich statements about this code and about `throttle` are true?",
        "```js\nfunction debounce(fn, ms) {\n  let timer;\n  return function (...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn.apply(this, args), ms);\n  };\n}\n```\n\nЯкі твердження про цей код і про `throttle` правильні?",
      ],
      [
        ["A `throttle` instead remembers when `fn` last ran and lets at most one call through per interval", "`throttle` натомість пам'ятає, коли `fn` востаннє виконувалася, і пропускає щонайбільше один виклик за інтервал"],
        ["This `debounce` calls `fn` on every call, just later", "Цей `debounce` викликає `fn` на кожен виклик, лише пізніше"],
        ["Each call restarts the timer, so `fn` runs once, `ms` after the last call", "Кожен виклик перезапускає таймер, тож `fn` виконується один раз через `ms` після останнього виклику"],
        ["The arrow function keeps `this` and the latest arguments of the wrapper call", "Стрілкова функція зберігає `this` і найсвіжіші аргументи виклику обгортки"],
      ],
      ["a", "c", "d"],
    ),
    question(
      "promise-all-impl",
      ["What must your own `promiseAll(items)` do to behave like `Promise.all`?", "Що має робити власний `promiseAll(items)`, щоб поводитися як `Promise.all`?"],
      [
        ["Count the settled promises and resolve when all are done; resolve with `[]` at once for an empty input", "Рахувати завершені проміси й виконувати результат, коли готові всі; для порожнього входу одразу повертати `[]`"],
        ["Reject as soon as any promise rejects, and wrap plain values with `Promise.resolve`", "Відхиляти, щойно будь-який проміс відхилено, і загортати звичайні значення в `Promise.resolve`"],
        ["Await the promises one after another in a `for` loop, so they run sequentially", "Чекати проміси по черзі в циклі `for`, щоб вони виконувалися послідовно"],
        ["Put each result at its own index, not in the order the promises settle", "Класти кожен результат за його індексом, а не в порядку завершення промісів"],
      ],
      ["a", "b", "d"],
    ),
    question(
      "deep-clone-impl",
      ["Which statements about deep cloning are true?", "Які твердження про глибоке клонування правильні?"],
      [
        ["`structuredClone(obj)` is built in and handles `Date`, `Map`, `Set` and circular references, but not functions or DOM nodes", "`structuredClone(obj)` вбудований і підтримує `Date`, `Map`, `Set` та циклічні посилання, але не функції чи DOM-вузли"],
        ["`JSON.parse(JSON.stringify(obj))` loses `undefined`, functions and `Map`s, turns dates into strings and throws on cycles", "`JSON.parse(JSON.stringify(obj))` губить `undefined`, функції та `Map`, перетворює дати на рядки й падає на циклах"],
        ["A hand-written recursive clone should keep a `WeakMap` from originals to copies to handle cycles", "Власний рекурсивний клон має тримати `WeakMap` з оригіналів у копії, щоб впоратися з циклами"],
        ["`{ ...obj }` makes a deep copy", "`{ ...obj }` робить глибоку копію"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "concurrency-limit",
      ["You must load 100 URLs, but no more than 5 at a time. Which approach works?", "Треба завантажити 100 URL, але не більше ніж 5 одночасно. Який підхід працює?"],
      [
        ["Split the list into chunks of 5 and run each chunk with `setTimeout`", "Розбити список на частини по 5 і запускати кожну через `setTimeout`"],
        ["Await each URL in a `for` loop: that is 5 at a time", "Чекати кожну URL у циклі `for`: це і є 5 одночасно"],
        ["`Promise.all(urls.map(fetch))`", "`Promise.all(urls.map(fetch))`"],
        ["Start 5 workers that each take the next URL when free", "Запустити 5 «воркерів», що беруть наступний URL, коли вільні"],
      ],
      "d",
      [
          "Start 5 workers; each takes the next index from a shared counter, awaits that task, stores the result at its index and repeats until the list is empty; then `await Promise.all(workers)`",
          "Запустити 5 «воркерів»; кожен бере наступний індекс зі спільного лічильника, чекає цю задачу, кладе результат за її індексом і повторює, доки список не скінчиться; потім `await Promise.all(workers)`",
        ],
    ),
    question(
      "own-map",
      ["Which details matter when you write your own `Array.prototype.map`?", "Які деталі важливі, коли пишеш власний `Array.prototype.map`?"],
      [
        ["Call the callback with `(element, index, array)` and the optional `thisArg`", "Викликати колбек із `(element, index, array)` і необов'язковим `thisArg`"],
        ["Return a new array of the same length and leave the original unchanged", "Повертати новий масив тієї самої довжини й не змінювати оригінал"],
        ["Skip holes in sparse arrays (`i in arr`), as the built-in method does", "Пропускати дірки в розріджених масивах (`i in arr`), як це робить вбудований метод"],
        ["Use an arrow function for the method, so `this` is the array", "Оголосити метод стрілковою функцією, щоб `this` був масивом"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "once",
      [
        "```js\nfunction once(fn) {\n  let called = false, result;\n  return function (...args) {\n    if (!called) { called = true; result = fn.apply(this, args); }\n    return result;\n  };\n}\nconst init = once(() => Math.random());\n```\n\nWhat do repeated calls to `init()` return?",
        "```js\nfunction once(fn) {\n  let called = false, result;\n  return function (...args) {\n    if (!called) { called = true; result = fn.apply(this, args); }\n    return result;\n  };\n}\nconst init = once(() => Math.random());\n```\n\nЩо повертають повторні виклики `init()`?",
      ],
      [
        ["A new random number each time", "Щоразу нове випадкове число"],
        ["The same number as the first call", "Те саме число, що й перший виклик"],
        ["`undefined` after the first call", "`undefined` після першого виклику"],
        ["An error on the second call", "Помилку на другому виклику"],
      ],
      "b",
      ["The same number as the first call: `fn` ran only once, and the closure keeps its result", "Те саме число, що й перший виклик: `fn` виконалася лише раз, а замикання зберігає її результат"],
    ),
    question(
      "empty-object",
      ["Which check tells you that a plain object `obj` has no own properties?", "Яка перевірка показує, що звичайний об'єкт `obj` не має власних властивостей?"],
      [
        ["`!obj`", "`!obj`"],
        ["`obj.length === 0`", "`obj.length === 0`"],
        ["`obj === {}`", "`obj === {}`"],
        ["`Object.keys(obj).length === 0`", "`Object.keys(obj).length === 0`"],
      ],
      "d",
      ["`Object.keys(obj).length === 0`: it counts own enumerable string keys; use `Reflect.ownKeys(obj).length === 0` to include symbols and non-enumerable keys", "`Object.keys(obj).length === 0`: рахує власні перелічувані рядкові ключі; щоб урахувати символи й неперелічувані ключі, використайте `Reflect.ownKeys(obj).length === 0`"],
    ),
    question(
      "array-intersection",
      ["What is an efficient way to find the common elements of two large arrays `a` and `b`?", "Який ефективний спосіб знайти спільні елементи двох великих масивів `a` і `b`?"],
      [
        ["`a.filter(x => b.includes(x))`: it is O(n) because `includes` is instant", "`a.filter(x => b.includes(x))`: це O(n), бо `includes` миттєвий"],
        ["`const set = new Set(b); a.filter(x => set.has(x))`, which is O(n + m)", "`const set = new Set(b); a.filter(x => set.has(x))`, що дає O(n + m)"],
        ["`a.concat(b)`", "`a.concat(b)`"],
        ["`a == b`", "`a == b`"],
      ],
      "b",
      [
          "`const set = new Set(b); a.filter(x => set.has(x))`, which is O(n + m); with two sets, `setA.intersection(setB)` (ES2025) does the same",
          "`const set = new Set(b); a.filter(x => set.has(x))`, що дає O(n + m); для двох множин те саме робить `setA.intersection(setB)` (ES2025)",
        ],
    ),
  ],
};

/** Questions 101–103 of the 2027 list: design tasks. */
export const top2027DesignQuiz: SlideDef = {
  kind: "quiz",
  slug: "top-2027-design-quiz",
  title: { en: "Design tasks", uk: "Задачі на проєктування" },
  questions: [
    question(
      "online-store",
      ["Which decisions make sense when designing an online store on React?", "Які рішення доречні під час проєктування інтернет-магазину на React?"],
      [
        ["Split the code by feature (catalog, cart, checkout, account) and take payments through a provider's hosted form or SDK", "Ділити код за функціональністю (каталог, кошик, оформлення, кабінет) і приймати оплату через розміщену форму чи SDK провайдера"],
        ["Calculate the final price only in the browser and trust it", "Рахувати кінцеву ціну лише в браузері й довіряти їй"],
        ["Server-render or prerender catalog and product pages (for example with Next.js) for SEO and a fast first load", "Рендерити на сервері чи пререндерити сторінки каталогу й товарів (наприклад, через Next.js) заради SEO та швидкого першого завантаження"],
        ["Keep server data (products, prices, stock) in a query cache and only UI and cart state on the client, with the cart saved on the server for signed-in users", "Тримати серверні дані (товари, ціни, залишки) в кеші запитів, а на клієнті — лише стан UI й кошика, причому кошик зареєстрованих користувачів зберігати на сервері"],
      ],
      ["a", "c", "d"],
    ),
    question(
      "notification-system",
      ["Which parts belong in a frontend notification system?", "Що має бути у фронтенд-системі сповіщень?"],
      [
        ["Delivery from the server via WebSocket or Server-Sent Events, with polling as a fallback, and Web Push through a Service Worker for closed tabs", "Доставка із сервера через WebSocket чи Server-Sent Events, з опитуванням як запасним варіантом, і Web Push через Service Worker для закритих вкладок"],
        ["A store of notifications with ids (to drop duplicates), read/unread state and a limit on how many toasts show at once", "Сховище сповіщень з id (щоб відкидати дублікати), станом «прочитано/непрочитано» й обмеженням кількості одночасних тостів"],
        ["Accessibility: announce toasts through an `aria-live` region and don't hide important messages too fast", "Доступність: оголошувати тости через область `aria-live` і не ховати важливі повідомлення надто швидко"],
        ["An `alert()` for every event", "`alert()` на кожну подію"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "search-filters",
      ["Which practices fit a search page with filters, sorting and pagination?", "Які практики пасують для сторінки пошуку з фільтрами, сортуванням і пагінацією?"],
      [
        ["Download the whole database to the browser and filter it there", "Завантажити всю базу даних у браузер і фільтрувати там"],
        ["Keep the query, filters, sort and page in the URL, so the result can be shared and the Back button works", "Тримати запит, фільтри, сортування й сторінку в URL, щоб результатом можна було поділитися, а кнопка «Назад» працювала"],
        ["Filter, sort and paginate on the server, debounce the text input and cancel stale requests", "Фільтрувати, сортувати й ділити на сторінки на сервері, застосовувати debounce до текстового поля й скасовувати застарілі запити"],
        ["Reset to the first page when a filter changes, and keep the previous results on screen while new ones load", "Повертатися на першу сторінку, коли змінюється фільтр, і тримати попередні результати на екрані, поки вантажаться нові"],
      ],
      ["b", "c", "d"],
    ),
    question(
      "infinite-feed",
      ["Which decisions fit a social feed with infinite scroll?", "Які рішення підходять для стрічки з нескінченним прокручуванням?"],
      [
        ["Cursor pagination, so new posts don't shift the pages", "Курсорна пагінація, щоб нові дописи не зсували сторінок"],
        ["Load the whole feed at once and hide the rest with CSS", "Завантажити всю стрічку одразу, а решту сховати через CSS"],
        ["Virtualize the list, so the DOM stays small", "Віртуалізувати список, щоб DOM лишався малим"],
        ["Reserve space for images, so the content doesn't jump", "Резервувати місце для зображень, щоб вміст не стрибав"],
      ],
      ["a", "c", "d"],
    ),
  ],
};
