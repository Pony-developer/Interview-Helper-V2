import type { SlideDef } from "../types";
import { question } from "./quiz";

/** Questions 1–8 of the 2027 list: experience and teamwork. */
export const top2027ExperienceQuiz: SlideDef = {
  kind: "quiz",
  slug: "top-2027-experience-quiz",
  title: { en: "Experience and teamwork", uk: "Досвід і робота в команді" },
  questions: [
    question(
      "experience-story",
      ["\"Tell us about your frontend experience.\" Which answer works best?", "«Розкажіть про свій досвід у frontend-розробці». Яка відповідь працює найкраще?"],
      [
        ["A two-minute story", "Розповідь на дві хвилини"],
        ["Listing every library you have ever installed", "Перелічити всі бібліотеки, які ви колись встановлювали"],
        ["Saying that everything is in the CV", "Сказати, що все є в резюме"],
        ["Reading your CV aloud, job by job, from the very first one", "Зачитати резюме вголос, місце за місцем, починаючи з найпершого"],
      ],
      "a",
      [
          "A two-minute story: the companies and products, your role, the stack, the kinds of tasks you owned, one or two results with numbers, and why the next step fits this role",
          "Розповідь на дві хвилини: компанії та продукти, ваша роль, стек, задачі, за які ви відповідали, один-два результати з цифрами і чому наступний крок пасує саме до цієї ролі",
        ],
    ),
    question(
      "team-organization",
      ["\"How was work organized in your team?\" What should a good answer include?", "«Як була організована робота у вашій команді?» Що має містити хороша відповідь?"],
      [
        ["The team size and roles: frontend and backend developers, QA, designer, product owner, team lead", "Розмір команди й ролі: frontend- і backend-розробники, QA, дизайнер, product owner, тимлід"],
        ["The process: Scrum or Kanban, sprint length, planning, stand-ups, retrospectives", "Процес: Scrum чи Kanban, довжина спринту, планування, стендапи, ретроспективи"],
        ["What exactly you owned and whom you worked with most", "За що саме відповідали ви та з ким працювали найбільше"],
        ["Complaints about former colleagues", "Скарги на колишніх колег"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "task-to-production",
      ["Which sequence is a typical path of a task from the backlog to production?", "Яка послідовність — типовий шлях задачі з беклогу до продакшену?"],
      [
        ["QA writes the code, developers test it", "QA пише код, розробники його тестують"],
        ["Release first, then write tests if users complain", "Спочатку реліз, а тести — якщо користувачі поскаржаться"],
        ["Code straight in `main`, then deploy from your own laptop", "Писати код одразу в `main`, а потім деплоїти зі свого ноутбука"],
        ["A branch, tests, code review, merge, staging, release", "Гілка, тести, код-рев'ю, злиття, staging, реліз"],
      ],
      "d",
      [
          "Refinement and estimation → a branch → code and tests → a pull request with CI checks and code review → merge → automatic deploy to staging and QA → release to production → monitoring",
          "Уточнення й оцінка → гілка → код і тести → pull request із перевірками CI та code review → злиття → автоматичний деплой на staging і QA → реліз у продакшен → моніторинг",
        ],
    ),
    question(
      "code-review",
      ["Which statements about code review are true?", "Які твердження про code review правильні?"],
      [
        ["A good answer about your frequent comments hides them and says you never had any", "Хороша відповідь про часті зауваження — приховати їх і сказати, що їх ніколи не було"],
        ["Its goal is shared ownership and catching problems early, not proving who is smarter", "Його мета — спільна відповідальність і раннє виявлення проблем, а не з'ясування, хто розумніший"],
        ["Small pull requests with a clear description get faster and better reviews", "Малі pull request-и зі зрозумілим описом отримують швидше й якісніше рев'ю"],
        ["Formatting and style are best left to linters and Prettier, so people discuss logic, naming and design", "Форматування й стиль краще лишити лінтерам і Prettier, щоб люди обговорювали логіку, назви та дизайн"],
      ],
      ["b", "c", "d"],
    ),
    question(
      "hardest-task",
      ["How do you best answer \"Tell us about the hardest technical problem you solved\"?", "Як найкраще відповісти на «Розкажіть про найскладнішу технічну задачу, яку ви розв'язали»?"],
      [
        ["Use a structure such as STAR", "Скористатися структурою на кшталт STAR"],
        ["Describe the team's work without saying what you did", "Описати роботу команди, не кажучи, що робили ви"],
        ["Pick the newest framework you have heard of and describe it", "Узяти найновіший фреймворк, про який ви чули, і розповісти про нього"],
        ["Say every task was easy for you", "Сказати, що всі задачі були для вас легкими"],
      ],
      "a",
      [
          "Use a structure such as STAR: the situation and constraints, your task, the options you weighed and why you chose one, what you did yourself, and the measurable result and lessons",
          "Скористатися структурою на кшталт STAR: ситуація й обмеження, ваша задача, варіанти, які ви зважували, і чому обрали один, що ви зробили самі, а також вимірюваний результат і висновки",
        ],
    ),
    question(
      "legacy-code",
      ["You must change a fragile legacy module with no tests. What is a sound approach?", "Треба змінити крихкий легасі-модуль без тестів. Який підхід розумний?"],
      [
        ["Rewrite the whole module from scratch over a weekend", "Переписати весь модуль із нуля за вихідні"],
        ["Pin its behavior with tests, then refactor in small steps", "Зафіксувати поведінку тестами, а потім рефакторити дрібними кроками"],
        ["Copy the module and change only the copy, leaving both in the codebase", "Скопіювати модуль і змінювати лише копію, залишивши обидва в кодовій базі"],
        ["Avoid touching it and work around it everywhere else", "Не чіпати його й обходити всюди деінде"],
      ],
      "b",
      [
          "First pin the current behavior with characterization tests, then make small refactorings in separate commits, change the behavior behind the tests, and improve the code you touch as you go",
          "Спершу зафіксувати поточну поведінку характеризаційними тестами, потім робити малі рефакторинги окремими комітами, змінювати поведінку під захистом тестів і поступово покращувати код, якого торкаєтеся",
        ],
    ),
    question(
      "architecture-decisions",
      ["Which practices help when you make architectural decisions?", "Які практики допомагають ухвалювати архітектурні рішення?"],
      [
        ["Writing down the context, the options, the trade-offs and the decision, for example in an Architecture Decision Record (ADR)", "Записувати контекст, варіанти, компроміси та рішення, наприклад в Architecture Decision Record (ADR)"],
        ["Building a small spike or prototype before committing to a risky choice", "Робити невеликий spike чи прототип, перш ніж погодитися на ризикований вибір"],
        ["Agreeing on the decision with the people who will live with it", "Погоджувати рішення з тими, кому з ним жити"],
        ["Keeping the reasons in your head so you can change your mind freely later", "Тримати причини в голові, щоб потім вільно змінювати думку"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "unfamiliar-codebase",
      ["Which steps help you get up to speed in an unfamiliar codebase?", "Які кроки допомагають швидко розібратися в незнайомій кодовій базі?"],
      [
        ["Run the project locally and read the README, `package.json` scripts and the folder structure", "Запустити проєкт локально й прочитати README, скрипти в `package.json` і структуру тек"],
        ["Trace one real user flow end to end in the debugger and the Network tab", "Простежити один реальний сценарій користувача від початку до кінця в дебагері та на вкладці Network"],
        ["Read recent pull requests and the tests, and take a small task early", "Переглянути нещодавні pull request-и й тести та рано взяти невелику задачу"],
        ["Refactor everything to your taste before understanding it", "Відрефакторити все на свій смак, ще не розібравшись"],
      ],
      ["a", "b", "c"],
    ),
  ],
};

/** Questions 9–13 of the 2027 list: CSS. */
export const top2027CssQuiz: SlideDef = {
  kind: "quiz",
  slug: "top-2027-css-quiz",
  title: { en: "CSS", uk: "CSS" },
  questions: [
    question(
      "cascade-layers",
      ["Which statements about the cascade and `@layer` are true?", "Які твердження про каскад і `@layer` правильні?"],
      [
        ["Styles outside any layer beat styles in layers (for normal declarations)", "Стилі поза шарами перемагають стилі в шарах (для звичайних оголошень)"],
        ["`@layer` raises the specificity of every selector inside it", "`@layer` підвищує специфічність кожного селектора всередині"],
        [
          "The cascade compares origin and importance first, then cascade layers, then specificity, and finally the order of appearance",
          "Каскад спершу порівнює джерело й важливість, потім каскадні шари, потім специфічність і нарешті порядок появи",
        ],
        ["Between layers, the layer declared later wins, whatever the specificity of the selectors", "Між шарами перемагає шар, оголошений пізніше, незалежно від специфічності селекторів"],
      ],
      ["a", "c", "d"],
    ),
    question(
      "stacking-context",
      ["An element has `z-index: 9999`, but it still appears under a sibling of its parent. What is the likely reason?", "Елемент має `z-index: 9999`, але все одно опиняється під сусідом свого батька. Яка ймовірна причина?"],
      [
        ["The browser ignores `z-index` on child elements", "Браузер ігнорує `z-index` на дочірніх елементах"],
        ["`z-index` only accepts values up to 1000", "`z-index` приймає значення лише до 1000"],
        ["Its parent forms a stacking context", "Його батько утворює контекст накладання"],
        ["`z-index` works only on elements with `display: block`", "`z-index` працює лише для елементів із `display: block`"],
      ],
      "c",
      [
          "Its parent forms a stacking context (for example with `opacity` below 1, a `transform`, `filter`, `isolation: isolate` or a positioned element with a `z-index`), so the child's `z-index` only counts inside that context",
          "Його батько утворює контекст накладання (наприклад, через `opacity` менше 1, `transform`, `filter`, `isolation: isolate` чи позиціонований елемент із `z-index`), тож `z-index` дитини діє лише всередині цього контексту",
        ],
    ),
    question(
      "flex-grow-shrink-basis",
      ["What does `flex: 1 0 200px` mean for a flex item?", "Що означає `flex: 1 0 200px` для flex-елемента?"],
      [
        ["Grow up to 200px, then shrink", "Рости до 200px, а потім стискатися"],
        ["Start from a size of 200px", "Почати з розміру 200px"],
        ["Exactly 200px wide, no matter what", "Рівно 200px завширшки за будь-яких умов"],
        ["One column out of 200", "Одна колонка з 200"],
      ],
      "b",
      [
          "Start from a size of 200px (`flex-basis`), take a share of the free space (`flex-grow: 1`) and never shrink below 200px (`flex-shrink: 0`)",
          "Почати з розміру 200px (`flex-basis`), забирати частку вільного місця (`flex-grow: 1`) і ніколи не стискатися менше ніж до 200px (`flex-shrink: 0`)",
        ],
    ),
    question(
      "has-selector",
      ["What does `.card:has(img)` select?", "Що вибирає `.card:has(img)`?"],
      [
        ["Nothing: `:has()` works only in JavaScript", "Нічого: `:has()` працює лише в JavaScript"],
        ["Every `img` inside a `.card`", "Кожен `img` усередині `.card`"],
        ["`.card` elements that contain an `img`", "Елементи `.card`, які містять `img`"],
        ["Only a `.card` that is itself an `img`", "Лише `.card`, який сам є `img`"],
      ],
      "c",
      ["`.card` elements that contain an `img`: `:has()` lets you style an element by what is inside it or after it", "Елементи `.card`, які містять `img`: `:has()` дає змогу стилізувати елемент за тим, що всередині нього чи після нього"],
    ),
    question(
      "container-queries",
      ["Which statements about container queries are true?", "Які твердження про container queries правильні?"],
      [
        ["The container is declared with `container-type: inline-size` and queried with `@container (min-width: 400px)`", "Контейнер оголошують через `container-type: inline-size`, а запит пишуть як `@container (min-width: 400px)`"],
        ["Units such as `cqi` and `cqw` are relative to the container's size", "Одиниці на кшталт `cqi` і `cqw` відносні до розміру контейнера"],
        ["They fully replace media queries, including print styles and user preferences", "Вони повністю замінюють медіазапити, зокрема стилі для друку й уподобання користувача"],
        ["They react to the size of a container element, not of the viewport, so a component adapts wherever it is placed", "Вони реагують на розмір елемента-контейнера, а не вікна, тож компонент підлаштовується там, де його розмістили"],
      ],
      ["a", "b", "d"],
    ),
  ],
};

/** Questions 14–27 of the 2027 list: JavaScript. */
export const top2027JavascriptQuiz: SlideDef = {
  kind: "quiz",
  slug: "top-2027-javascript-quiz",
  title: { en: "JavaScript", uk: "JavaScript" },
  questions: [
    question(
      "execution-context",
      ["Which statements about execution contexts and the call stack are true?", "Які твердження про контекст виконання й стек викликів правильні?"],
      [
        ["Callbacks of `setTimeout` run in the middle of the current stack", "Колбеки `setTimeout` виконуються посеред поточного стека"],
        ["Each function call creates an execution context with its variables, its outer scope reference and its `this`", "Кожен виклик функції створює контекст виконання з його змінними, посиланням на зовнішню область видимості та `this`"],
        ["The call stack holds these contexts: a call pushes one, a return pops it", "Стек викликів зберігає ці контексти: виклик додає один, повернення знімає його"],
        ["Too deep recursion overflows the stack with `RangeError: Maximum call stack size exceeded`", "Надто глибока рекурсія переповнює стек: `RangeError: Maximum call stack size exceeded`"],
      ],
      ["b", "c", "d"],
    ),
    question(
      "currying",
      ["What is currying?", "Що таке каррування?"],
      [
        ["Caching the results of a function", "Кешування результатів функції"],
        ["Turning `f(a, b, c)` into `f(a)(b)(c)`", "Перетворення `f(a, b, c)` на `f(a)(b)(c)`"],
        ["Calling a function right after it is declared", "Виклик функції одразу після оголошення"],
        ["Running several functions in parallel", "Паралельний запуск кількох функцій"],
      ],
      "b",
      [
          "Turning `f(a, b, c)` into `f(a)(b)(c)`: a chain of functions that each take one argument, which makes partial application easy",
          "Перетворення `f(a, b, c)` на `f(a)(b)(c)`: ланцюжок функцій, кожна з яких приймає один аргумент, що спрощує часткове застосування",
        ],
    ),
    question(
      "pure-functions",
      ["Which statements about pure functions and immutability are true?", "Які твердження про чисті функції та іммутабельність правильні?"],
      [
        ["`Math.random()` and `Date.now()` inside a function make it impure", "`Math.random()` і `Date.now()` усередині функції роблять її нечистою"],
        ["A pure function returns the same result for the same arguments and has no side effects", "Чиста функція повертає той самий результат для тих самих аргументів і не має побічних ефектів"],
        ["Updating data immutably (a new object instead of a mutated one) makes changes easy to detect with a cheap `===` check", "Іммутабельне оновлення даних (новий об'єкт замість зміненого) дає змогу помічати зміни дешевою перевіркою `===`"],
        ["A function that changes the array passed to it with `push` is still pure", "Функція, що змінює переданий їй масив через `push`, усе одно чиста"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "bind-twice",
      [
        "What does this print?\n\n```js\nfunction show() { console.log(this.name); }\nconst f = show.bind({ name: 'A' }).bind({ name: 'B' }).bind({ name: 'C' });\nf();\n```",
        "Що виведе цей код?\n\n```js\nfunction show() { console.log(this.name); }\nconst f = show.bind({ name: 'A' }).bind({ name: 'B' }).bind({ name: 'C' });\nf();\n```",
      ],
      [
        ["It throws a TypeError", "Він кидає TypeError"],
        ["`C`", "`C`"],
        ["`A`", "`A`"],
        ["`B`", "`B`"],
      ],
      "c",
      ["`A`: the first `bind` fixes `this` for good; later calls can only add arguments", "`A`: перший `bind` фіксує `this` назавжди; наступні виклики можуть лише додати аргументи"],
    ),
    question(
      "proto-vs-prototype",
      ["Which statements about `__proto__` and `prototype` are true?", "Які твердження про `__proto__` і `prototype` правильні?"],
      [
        ["`prototype` is a property of functions: it becomes the prototype of objects created with `new` that function", "`prototype` — властивість функцій: вона стає прототипом об'єктів, створених через `new` з цією функцією"],
        ["`obj.__proto__` is a legacy accessor to the object's own prototype; `Object.getPrototypeOf(obj)` is the modern way", "`obj.__proto__` — застарілий аксесор до прототипу самого об'єкта; сучасний спосіб — `Object.getPrototypeOf(obj)`"],
        ["For `const user = new User()`, `Object.getPrototypeOf(user) === User.prototype`", "Для `const user = new User()` маємо `Object.getPrototypeOf(user) === User.prototype`"],
        ["The prototype chain ends with `undefined`", "Ланцюжок прототипів закінчується на `undefined`"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "remove-duplicates",
      ["How do you remove duplicate users by `id` while keeping the first occurrence?", "Як прибрати дублікати користувачів за `id`, залишивши перше входження?"],
      [
        ["`users.sort()` removes duplicates automatically", "`users.sort()` автоматично прибирає дублікати"],
        ["`JSON.parse(JSON.stringify(users))`", "`JSON.parse(JSON.stringify(users))`"],
        ["`[...new Set(users)]`: a `Set` compares objects by their fields", "`[...new Set(users)]`: `Set` порівнює об'єкти за полями"],
        ["Track seen ids", "Запам'ятовувати бачені id"],
      ],
      "d",
      [
          "Track seen ids: `const seen = new Set(); users.filter(u => !seen.has(u.id) && seen.add(u.id))` (O(n)); for primitives `[...new Set(arr)]` is enough",
          "Запам'ятовувати бачені id: `const seen = new Set(); users.filter(u => !seen.has(u.id) && seen.add(u.id))` (O(n)); для примітивів достатньо `[...new Set(arr)]`",
        ],
    ),
    question(
      "promise-finally",
      ["Which statements about promise instance methods are true?", "Які твердження про методи екземпляра промісу правильні?"],
      [
        ["`then(onFulfilled, onRejected)`, `catch(onRejected)` and `finally(onFinally)` all return a new promise", "`then(onFulfilled, onRejected)`, `catch(onRejected)` і `finally(onFinally)` повертають новий проміс"],
        ["The `finally` callback gets no arguments and passes the original value or error through", "Колбек `finally` не отримує аргументів і пропускає далі початкове значення чи помилку"],
        ["If the `finally` callback throws, the chain rejects with that new error", "Якщо колбек `finally` кидає помилку, ланцюжок відхиляється з цією новою помилкою"],
        ["A value returned from `finally` replaces the result of the chain", "Значення, повернене з `finally`, замінює результат ланцюжка"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "own-promise",
      ["What must a minimal Promise implementation get right?", "Що має правильно робити мінімальна реалізація Promise?"],
      [
        ["Run `then` callbacks synchronously to be faster", "Запускати колбеки `then` синхронно, щоб було швидше"],
        ["Settle only once: the first `resolve` or `reject` wins, and later calls are ignored", "Встановлюватися лише один раз: перемагає перший `resolve` чи `reject`, а наступні виклики ігноруються"],
        ["Store `then` callbacks while pending and run them asynchronously (as microtasks), even if already settled", "Зберігати колбеки `then`, поки проміс очікує, і запускати їх асинхронно (як мікрозадачі), навіть якщо він уже встановлений"],
        ["Return a new promise from `then` and adopt the state of a promise or thenable returned by the callback", "Повертати новий проміс із `then` і переймати стан промісу чи thenable, поверненого колбеком"],
      ],
      ["b", "c", "d"],
    ),
    question(
      "target-vs-currenttarget",
      [
        "A click listener is attached to `<ul>`, and the user clicks a `<li>` inside it. What are `event.target` and `event.currentTarget`?",
        "Слухач кліку висить на `<ul>`, а користувач клацає `<li>` усередині. Чим є `event.target` і `event.currentTarget`?",
      ],
      [
        ["`target` is the `<li>` that was clicked", "`target` — `<li>`, який клацнули"],
        ["`target` is the `<ul>`; `currentTarget` is the `<li>`", "`target` — `<ul>`; `currentTarget` — `<li>`"],
        ["Both are the `<li>`", "Обидва — `<li>`"],
        ["Both are the `<ul>`", "Обидва — `<ul>`"],
      ],
      "a",
      ["`target` is the `<li>` that was clicked; `currentTarget` is the `<ul>` whose listener is running", "`target` — `<li>`, який клацнули; `currentTarget` — `<ul>`, чий слухач зараз виконується"],
    ),
    question(
      "raf-vs-timers",
      ["Which statements about `requestAnimationFrame` are true?", "Які твердження про `requestAnimationFrame` правильні?"],
      [
        ["It guarantees exactly 60 calls per second on every device", "Він гарантує рівно 60 викликів на секунду на кожному пристрої"],
        ["Its callback runs right before the browser paints the next frame, in step with the display's refresh rate", "Його колбек виконується прямо перед тим, як браузер малює наступний кадр, у такт частоті оновлення екрана"],
        ["It runs once; for an animation you call it again from the callback", "Він спрацьовує один раз; для анімації його викликають знову з колбека"],
        ["It is paused in background tabs, which saves battery", "У фонових вкладках він призупиняється, що економить батарею"],
      ],
      ["b", "c", "d"],
    ),
    question(
      "static-vs-dynamic-import",
      ["How does `import('./chart.js')` differ from `import { draw } from './chart.js'`?", "Чим `import('./chart.js')` відрізняється від `import { draw } from './chart.js'`?"],
      [
        ["`import()` loads the module on demand", "`import()` завантажує модуль на вимогу"],
        ["`import()` works only in Node.js", "`import()` працює лише в Node.js"],
        ["The static import loads the module lazily", "Статичний імпорт завантажує модуль ліниво"],
        ["They are the same", "Вони однакові"],
      ],
      "a",
      [
          "The static import is resolved before the code runs and must be at the top level; `import()` is an expression that loads the module on demand and returns a promise of it, so bundlers split it into a separate chunk",
          "Статичний імпорт розв'язується до виконання коду й має бути на верхньому рівні; `import()` — вираз, що завантажує модуль на вимогу й повертає проміс із ним, тож бандлери виносять його в окремий чанк",
        ],
    ),
    question(
      "tree-shaking",
      ["Which of these can stop a bundler from tree-shaking unused code?", "Що з цього може завадити бандлеру прибрати невикористаний код (tree shaking)?"],
      [
        ["Modules with side effects at the top level, when `package.json` doesn't declare `\"sideEffects\": false`", "Модулі з побічними ефектами на верхньому рівні, коли `package.json` не оголошує `\"sideEffects\": false`"],
        ["Importing the whole namespace and reading members dynamically, such as `lib[name]`", "Імпорт усього простору імен і динамічне читання членів, як-от `lib[name]`"],
        ["Using named ES module imports such as `import { debounce } from 'lodash-es'`", "Іменовані імпорти ES-модулів, як-от `import { debounce } from 'lodash-es'`"],
        ["The library is published only as CommonJS (`require`/`module.exports`)", "Бібліотека опублікована лише як CommonJS (`require`/`module.exports`)"],
      ],
      ["a", "b", "d"],
    ),
    question(
      "garbage-collection",
      ["Which statements about garbage collection in JavaScript are true?", "Які твердження про збирання сміття в JavaScript правильні?"],
      [
        ["You free memory yourself with `delete obj`", "Пам'ять звільняють самі через `delete obj`"],
        ["An object can be freed once it is no longer reachable from the roots (globals, the current call stack)", "Об'єкт можна звільнити, щойно він стає недосяжним із коренів (глобальних змінних, поточного стека викликів)"],
        ["Engines use mark-and-sweep, so two objects that refer only to each other are still collected", "Рушії використовують mark-and-sweep, тож два об'єкти, що посилаються лише один на одного, все одно буде зібрано"],
        ["V8 splits the heap into generations: most objects die young and are collected cheaply", "V8 ділить купу на покоління: більшість об'єктів помирають молодими, і їх збирають дешево"],
      ],
      ["b", "c", "d"],
    ),
    question(
      "weakref",
      ["Which statements about `WeakRef` and `FinalizationRegistry` are true?", "Які твердження про `WeakRef` і `FinalizationRegistry` правильні?"],
      [
        ["They fit caches of large objects, but program logic must not depend on when collection happens", "Вони підходять для кешів великих об'єктів, але логіка програми не має залежати від того, коли відбудеться збирання"],
        ["A `WeakRef` keeps its object alive until you call `deref()`", "`WeakRef` тримає свій об'єкт живим, доки ви не викличете `deref()`"],
        ["`ref.deref()` returns the object, or `undefined` if it has been collected", "`ref.deref()` повертає об'єкт або `undefined`, якщо його вже зібрано"],
        ["A `FinalizationRegistry` callback may run some time after collection, or never", "Колбек `FinalizationRegistry` може спрацювати через якийсь час після збирання або не спрацювати взагалі"],
      ],
      ["a", "c", "d"],
    ),
  ],
};

/** Questions 28–32 of the 2027 list: TypeScript. */
export const top2027TypescriptQuiz: SlideDef = {
  kind: "quiz",
  slug: "top-2027-typescript-quiz",
  title: { en: "TypeScript", uk: "TypeScript" },
  questions: [
    question(
      "exclude-extract",
      [
        "```ts\ntype Status = 'idle' | 'loading' | 'success' | 'error';\ntype A = Exclude<Status, 'idle' | 'loading'>;\ntype B = Extract<Status, 'idle' | 'loading'>;\n```\n\nWhat are `A` and `B`?",
        "```ts\ntype Status = 'idle' | 'loading' | 'success' | 'error';\ntype A = Exclude<Status, 'idle' | 'loading'>;\ntype B = Extract<Status, 'idle' | 'loading'>;\n```\n\nЧим є `A` і `B`?",
      ],
      [
        ["`A` is `'idle' | 'loading'`, `B` is `'success' | 'error'`", "`A` — `'idle' | 'loading'`, `B` — `'success' | 'error'`"],
        ["Both are `never`", "Обидва — `never`"],
        ["Both are `Status`", "Обидва — `Status`"],
        ["`A` is `'success' | 'error'`, `B` is `'idle' | 'loading'`", "`A` — `'success' | 'error'`, `B` — `'idle' | 'loading'`"],
      ],
      "d",
    ),
    question(
      "enum-vs-union",
      ["Why do many teams prefer `type Role = 'admin' | 'user'` over `enum Role { Admin = 'admin', User = 'user' }`?", "Чому багато команд віддають перевагу `type Role = 'admin' | 'user'` замість `enum Role { Admin = 'admin', User = 'user' }`?"],
      [
        ["Type-stripping tools (Node.js running `.ts` files, the `erasableSyntaxOnly` option) don't support enums", "Інструменти, що лише стирають типи (Node.js із запуском `.ts`-файлів, опція `erasableSyntaxOnly`), не підтримують enum"],
        ["Unions of literals can't be checked for exhaustiveness", "Об'єднання літералів не можна перевірити на вичерпність"],
        ["A union of literals disappears at compile time, while an `enum` emits a runtime object", "Об'єднання літералів зникає під час компіляції, а `enum` створює об'єкт у рантаймі"],
        ["A plain string from JSON already fits the union, while a string enum needs a cast or a mapping", "Звичайний рядок із JSON одразу підходить під об'єднання, а рядковий enum потребує приведення чи мапінгу"],
      ],
      ["a", "c", "d"],
    ),
    question(
      "async-function-type",
      ["How do you type an async function that loads a `User`?", "Як типізувати асинхронну функцію, що завантажує `User`?"],
      [
        ["`async function loadUser(id: string): Promise<User>`", "`async function loadUser(id: string): Promise<User>`"],
        ["`async function loadUser(id: string): Async<User>`", "`async function loadUser(id: string): Async<User>`"],
        ["Async functions can't have a return type", "Асинхронним функціям не можна вказати тип результату"],
        ["`async function loadUser(id: string): User`", "`async function loadUser(id: string): User`"],
      ],
      "a",
      ["`async function loadUser(id: string): Promise<User>`: an async function always returns a promise", "`async function loadUser(id: string): Promise<User>`: асинхронна функція завжди повертає проміс"],
    ),
    question(
      "dynamic-keys",
      ["Which statements about typing an object with dynamic keys are true?", "Які твердження про типізацію об'єкта з динамічними ключами правильні?"],
      [
        ["With a union of keys, `Record<'en' | 'uk', string>` requires every key to be present", "З об'єднанням ключів `Record<'en' | 'uk', string>` вимагає наявності кожного ключа"],
        ["With `noUncheckedIndexedAccess`, reading `dict[key]` gives `number | undefined`, which is honest about missing keys", "З `noUncheckedIndexedAccess` читання `dict[key]` дає `number | undefined`, що чесно враховує відсутні ключі"],
        ["Dynamic keys can only be typed as `any`", "Динамічні ключі можна типізувати лише як `any`"],
        ["`Record<string, number>` and `{ [key: string]: number }` describe a dictionary of numbers", "`Record<string, number>` і `{ [key: string]: number }` описують словник чисел"],
      ],
      ["a", "b", "d"],
    ),
    question(
      "underscore-keys",
      ["How do you require every key of an object to start with an underscore?", "Як вимагати, щоб кожен ключ об'єкта починався з нижнього підкреслення?"],
      [
        ["It can't be done in TypeScript", "У TypeScript це неможливо"],
        ["`type Private = { [key: string & '_']: unknown }`", "`type Private = { [key: string & '_']: unknown }`"],
        ["Use a template literal pattern in an index signature", "Використати шаблон із шаблонного літерального типу в індексній сигнатурі"],
        ["`type Private = Record<RegExp, unknown>`", "`type Private = Record<RegExp, unknown>`"],
      ],
      "c",
      [
          "Use a template literal pattern in an index signature: `` type Private = { [key: `_${string}`]: unknown } ``; to turn the keys of an existing type into such keys, remap them: `` { [K in keyof T as `_${K & string}`]: T[K] } ``",
          "Використати шаблон із шаблонного літерального типу в індексній сигнатурі: `` type Private = { [key: `_${string}`]: unknown } ``; щоб перетворити ключі наявного типу на такі, переназвати їх: `` { [K in keyof T as `_${K & string}`]: T[K] } ``",
        ],
    ),
  ],
};
