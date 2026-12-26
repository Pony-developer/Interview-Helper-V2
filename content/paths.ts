/**
 * Career paths: an ordered route through existing courses toward one role.
 * Paths only reference courses by slug; course titles, summaries and modules come from the course data.
 */
export type Localized = { en: string; uk: string };

export type PathStep = {
  /** Slug of a course in content/courses.ts (and the `courses` table). */
  course: string;
  /** Why this course sits at this point of the route. */
  why: Localized;
};

export type PathContent = {
  slug: string;
  title: Localized;
  summary: Localized;
  /** What someone who finishes the path can do on the job. */
  outcomes: Localized[];
  steps: PathStep[];
  /** Skill slugs (content/skills.ts) for the closing mock interview. */
  practiceSkills: string[];
};

export const paths: PathContent[] = [
  {
    slug: "dynamics-crm-developer",
    title: { en: "Dynamics CRM Developer", uk: "Dynamics CRM розробник" },
    summary: {
      en: "The route to a Dynamics 365 and Power Platform developer role: first Git and Git Flow, the way the team shares and ships code, then the C# that plugins and custom APIs are written in and how it works under the hood, then the logic and exact thinking behind every condition and every bug hunt, then the algorithms and data structures that every interview tests and that keep code fast, then the design patterns that shape well-built code, the relational thinking behind Dataverse tables, relationships and queries, then the HTML that web resources and portals are built of, the JavaScript they run on and the CSS that makes them look right, and the TypeScript that PCF controls and typed form scripts are written in, then the platform itself: plug-ins, solutions, integrations and security, then cybersecurity for Dynamics 365: web attacks, identity, secrets, secure web resources, Power Pages and plug-ins, and finally DevOps: the pipelines and cloud that take your work to production.",
      uk: "Шлях до ролі розробника Dynamics 365 і Power Platform: спершу Git і Git Flow, якими команда ділиться кодом і випускає його, далі C#, яким пишуть плагіни та custom API, і те, як він працює під капотом, далі логіка й точне мислення, на яких тримаються кожна умова й кожен пошук бага, далі алгоритми та структури даних, які перевіряють на кожній співбесіді й завдяки яким код працює швидко, далі патерни проєктування, з яких складається добре збудований код, реляційне мислення, на якому тримаються таблиці, зв'язки та запити Dataverse, далі HTML, з якого складаються веб-ресурси й портали, JavaScript, на якому вони працюють, і CSS, який дає їм вигляд, а також TypeScript, яким пишуть PCF-контроли й типізовані скрипти форм, далі сама платформа: плагіни, рішення, інтеграції та безпека, далі кібербезпека для Dynamics 365: вебатаки, ідентичність, секрети, безпечні веб-ресурси, Power Pages і плагіни, і насамкінець DevOps: конвеєри та хмара, які доставляють вашу роботу в продакшн.",
    },
    outcomes: [
      {
        en: "Write and unit-test server-side C#, the language of plugins, custom workflow activities and custom APIs",
        uk: "Писати й покривати тестами серверний C#: мову плагінів, custom workflow activities і custom API",
      },
      {
        en: "Reason about async code, dependency injection and clean structure in Azure Functions and integrations",
        uk: "Розуміти асинхронний код, dependency injection і чисту структуру в Azure Functions та інтеграціях",
      },
      {
        en: "Explain what happens under the hood: garbage collection and disposal, thread safety, reflection, serialization and HttpClient usage in integrations",
        uk: "Пояснювати, що відбувається під капотом: збирання сміття та звільнення ресурсів, потокобезпечність, рефлексію, серіалізацію та використання HttpClient в інтеграціях",
      },
      {
        en: "Reason precisely: simplify conditions, turn vague requirements into decision tables and state machines, and debug by testing hypotheses instead of guessing",
        uk: "Мислити точно: спрощувати умови, перетворювати розмиті вимоги на таблиці рішень і скінченні автомати та налагоджувати код, перевіряючи гіпотези, а не вгадуючи",
      },
      {
        en: "Choose the right data structure and algorithm, state its Big O, and solve the algorithmic interview task: hashing, two pointers, sliding windows, trees, graphs, heaps and dynamic programming",
        uk: "Обирати правильні структуру даних і алгоритм, називати їхню складність Big O та розв'язувати алгоритмічну задачу на співбесіді: хешування, два вказівники, ковзні вікна, дерева, графи, купи й динамічне програмування",
      },
      {
        en: "Recognize and apply the classic design patterns, and explain in plain words why a plug-in or integration is built the way it is",
        uk: "Розпізнавати й застосовувати класичні патерни проєктування та простими словами пояснювати, чому плагін чи інтеграцію побудовано саме так",
      },
      {
        en: "Model tables and relationships the way Dataverse stores them: keys, lookups and many-to-many",
        uk: "Моделювати таблиці та зв'язки так, як їх зберігає Dataverse: ключі, lookup-поля, many-to-many",
      },
      {
        en: "Write and tune queries: the thinking behind FetchXML, views and reporting",
        uk: "Писати й оптимізувати запити: мислення, що стоїть за FetchXML, поданнями та звітами",
      },
      {
        en: "Explain transactions and locking, since synchronous plugins run inside the platform's database transaction",
        uk: "Пояснювати транзакції та блокування, адже синхронні плагіни виконуються всередині транзакції платформи",
      },
      {
        en: "Write the client side in modern JavaScript: async form scripts, Web API calls, events and error handling that don't freeze or break the form",
        uk: "Писати клієнтську частину сучасним JavaScript: асинхронні скрипти форм, виклики Web API, події та обробку помилок, які не заморожують і не ламають форму",
      },
      {
        en: "Write PCF controls and form scripts in strict TypeScript: typed Xrm calls, discriminated unions, generics and validation of data at the borders",
        uk: "Писати PCF-контроли та скрипти форм на строгому TypeScript: типізовані виклики Xrm, розмічені об'єднання, узагальнення та перевірка даних на межах",
      },
      {
        en: "Mark up web resources, portal pages and forms in semantic, accessible and safe HTML that works from the keyboard and on any screen",
        uk: "Розмічати веб-ресурси, сторінки порталів і форми семантичним, доступним і безпечним HTML, що працює з клавіатури та на будь-якому екрані",
      },
      {
        en: "Style web resources, PCF controls and Power Pages in modern CSS: responsive layouts, themes and accessible states that don't leak onto the form",
        uk: "Оформлювати веб-ресурси, PCF-контроли й Power Pages сучасним CSS: адаптивні розкладки, теми й доступні стани, які не витікають на форму",
      },
      {
        en: "Build plug-ins and Custom APIs, ship them in managed solutions, and design security roles, teams and integrations",
        uk: "Створювати плагіни та Custom API, постачати їх у керованих рішеннях, проєктувати ролі безпеки, команди та інтеграції",
      },
      {
        en: "Secure a Dynamics 365 solution end to end: threat-model it, stop XSS and injection in web resources, lock down Power Pages permissions, authenticate integrations without secrets in code, write plug-ins that don't escalate privileges, and detect and respond to incidents",
        uk: "Захищати рішення Dynamics 365 від початку до кінця: моделювати загрози, зупиняти XSS та ін'єкції у веб-ресурсах, обмежувати дозволи Power Pages, автентифікувати інтеграції без секретів у коді, писати плагіни, що не підвищують привілеїв, виявляти інциденти й реагувати на них",
      },
      {
        en: "Work in Git like a team member: branches and pull requests, merge conflicts, rebase and undoing mistakes, and Git Flow releases and hotfixes of versioned Dynamics 365 solutions",
        uk: "Працювати в Git як учасник команди: гілки й pull request, конфлікти злиття, rebase і скасування помилок, релізи та hotfix версійних рішень Dynamics 365 за Git Flow",
      },
      {
        en: "Automate delivery: build, test and deploy through CI/CD pipelines, run integrations in containers, and keep them monitored and secure in the cloud",
        uk: "Автоматизувати доставку: збирати, тестувати й розгортати через конвеєри CI/CD, запускати інтеграції в контейнерах, стежити за ними та захищати їх у хмарі",
      },
    ],
    steps: [
      {
        course: "git",
        why: {
          en: "Start with the tool every team uses from day one. Branches, pull requests, conflict resolution and undoing mistakes in Git are part of every task you'll do, and Git Flow is how many Dynamics 365 teams ship versioned solutions through DEV, UAT and production. The last modules connect Git to solutions, environments and release tags, which the Dynamics CRM course builds on later.",
          uk: "Почніть з інструмента, яким кожна команда користується з першого дня. Гілки, pull request, розв'язання конфліктів і скасування помилок у Git — частина кожної вашої задачі, а Git Flow — те, як багато команд Dynamics 365 випускають версійні рішення через DEV, UAT і продакшн. Останні модулі пов'язують Git із рішеннями, середовищами й тегами релізів, на чому згодом будується курс Dynamics CRM.",
        },
      },
      {
        course: "csharp",
        why: {
          en: "Every server-side extension of Dynamics 365 is .NET code. Get fluent with types, LINQ, exceptions, async/await and testing before you meet IPlugin and the SDK.",
          uk: "Кожне серверне розширення Dynamics 365 це код на .NET. Опануйте типи, LINQ, винятки, async/await і тестування, перш ніж братися за IPlugin та SDK.",
        },
      },
      {
        course: "advanced-csharp",
        why: {
          en: "Then go deeper than everyday C#: how the CLR, garbage collector and thread pool really behave, delegates and expression trees behind LINQ, reflection and attributes, async pitfalls, locking, serialization and HTTP. Plug-ins run in a sandbox with strict time limits and are inspected via reflection by the platform, so this depth is what separates a working plug-in from a reliable one.",
          uk: "Далі заглибтеся за межі повсякденного C#: як насправді поводяться CLR, збирач сміття та пул потоків, делегати й дерева виразів за LINQ, рефлексія та атрибути, пастки async, блокування, серіалізація та HTTP. Плагіни виконуються в пісочниці зі строгими обмеженнями часу, а платформа досліджує їх через рефлексію, тож саме ця глибина відрізняє плагін, що просто працює, від надійного.",
        },
      },
      {
        course: "logic-thinking",
        why: {
          en: "Before algorithms, train the reasoning itself. Business rules in a CRM are conditions: when a plug-in fires, who may see a record, which status may follow which. This course teaches you to simplify such conditions, find the gaps in a client's requirements with decision tables and state machines, and debug by testing hypotheses. Loop invariants and induction prepare you for the algorithms course. It's taught in English; a few practices use basic JavaScript, so if you don't know it yet, come back to them after the JavaScript course.",
          uk: "Перед алгоритмами потренуйте саме мислення. Бізнес-правила в CRM — це умови: коли спрацьовує плагін, хто може бачити запис, який статус може йти за яким. Курс учить спрощувати такі умови, знаходити прогалини у вимогах клієнта за допомогою таблиць рішень і скінченних автоматів та налагоджувати код, перевіряючи гіпотези. Інваріанти циклів та індукція готують до курсу алгоритмів. Курс викладається англійською; кілька практик потребують базового JavaScript, тож якщо ви його ще не знаєте, поверніться до них після курсу JavaScript.",
        },
      },
      {
        course: "algorithms",
        why: {
          en: "With C# in hand, learn to choose the right data structure and algorithm. Interviews for every level include an algorithmic task, and the same knowledge decides whether a plug-in that loops over thousands of records, a data migration or a duplicate-detection job runs in seconds or hits the two-minute sandbox limit. Focus on complexity, hashing, sorting and searching, trees and graphs first; the dynamic programming and advanced structures modules can wait until you prepare for the interview.",
          uk: "Коли C# уже в руках, навчіться обирати правильні структуру даних і алгоритм. Співбесіди на будь-який рівень мають алгоритмічну задачу, а ці самі знання вирішують, чи плагін, що перебирає тисячі записів, міграція даних чи пошук дублікатів відпрацює за секунди, чи впреться у двохвилинний ліміт пісочниці. Спершу зосередьтеся на складності, хешуванні, сортуванні й пошуку, деревах і графах; модулі про динамічне програмування та просунуті структури можна лишити до підготовки до співбесіди.",
        },
      },
      {
        course: "design-patterns",
        why: {
          en: "With the language in hand, learn how to shape code. Plug-ins are a pipeline of handlers, Execute takes request objects, services come from factories: knowing the patterns behind them makes plug-ins testable and the interview questions on architecture easy.",
          uk: "Коли мова вже в руках, навчіться правильно будувати код. Плагіни — це конвеєр обробників, Execute приймає об'єкти запитів, сервіси приходять із фабрик: знання патернів, що стоять за цим, робить плагіни тестованими, а питання про архітектуру на співбесіді — простими.",
        },
      },
      {
        course: "databases",
        why: {
          en: "Dataverse is a relational store underneath. Joins, indexes, transactions and schema design explain how tables, lookups and FetchXML behave, and how to keep them fast.",
          uk: "Під Dataverse лежить реляційне сховище. З'єднання, індекси, транзакції та проєктування схеми пояснюють, як поводяться таблиці, lookup-поля і FetchXML і як зберегти їхню швидкодію.",
        },
      },
      {
        course: "html",
        why: {
          en: "Now the client side, starting with its foundation. HTML web resources on forms, PCF controls, Power Pages and email templates are all markup, and JavaScript works with the tree the browser builds from it. Focus on semantic structure, forms, accessibility and the module on HTML in Dynamics 365; the practice gyms and bug hunts are great for revising before the interview.",
          uk: "Тепер клієнтська частина, і починається вона з основи. HTML веб-ресурси на формах, PCF-контроли, Power Pages і шаблони листів — усе це розмітка, а JavaScript працює з деревом, яке браузер із неї будує. Зосередьтеся на семантичній структурі, формах, доступності та модулі про HTML у Dynamics 365; тренажери й полювання на помилки добре підуть для повторення перед співбесідою.",
        },
      },
      {
        course: "javascript",
        why: {
          en: "Everything a user clicks on a form runs JavaScript: form scripts, ribbon commands, web resources and PCF controls. Learn the language before its Client API: functions and callbacks, this, promises and async/await, events, modules and error handling. Its algorithms module revisits the Algorithms and Data Structures course in JavaScript, and the interview drills can wait until the end of the path.",
          uk: "Усе, що користувач натискає на формі, виконує JavaScript: скрипти форм, команди стрічки, веб-ресурси та PCF-контроли. Опануйте мову раніше за її Client API: функції та колбеки, this, проміси й async/await, події, модулі та обробку помилок. Його модуль про алгоритми повторює курс «Алгоритми та структури даних» на JavaScript, а підготовку до співбесід можна лишити на кінець шляху.",
        },
      },
      {
        course: "css",
        why: {
          en: "JavaScript makes your web resources work; CSS makes them look like a part of the product. HTML web resources, PCF controls and Power Pages all need styles that fit any width of a form and don't leak onto it. Focus on selectors, the cascade, Flexbox, Grid and the module on CSS in Dynamics 365; the practice gyms can wait until the frontend interview stage.",
          uk: "JavaScript змушує ваші веб-ресурси працювати, а CSS — мати вигляд частини продукту. HTML веб-ресурсам, PCF-контролам і Power Pages потрібні стилі, що пасують до будь-якої ширини форми й не витікають на неї. Зосередьтеся на селекторах, каскаді, Flexbox, Grid і модулі про CSS у Dynamics 365; тренажери можна лишити до етапу frontend-співбесіди.",
        },
      },
      {
        course: "typescript",
        why: {
          en: "Then add types to the JavaScript you've learned. PCF controls are TypeScript projects from the first `pac pcf init`, and many teams write form scripts and web resources in TypeScript with the Xrm typings, so that a misspelled column name or a missing null check is caught before the solution is imported. Focus on the type system, narrowing, generics and the module on TypeScript in Dynamics 365; mapped and conditional types can wait until you meet them in library code.",
          uk: "Далі додайте типи до вивченого JavaScript. PCF-контроли — це проєкти на TypeScript від першого `pac pcf init`, а багато команд пишуть скрипти форм і веб-ресурси на TypeScript із типами Xrm, щоб хибна назва стовпця чи пропущена перевірка на null виявлялися ще до імпорту рішення. Зосередьтеся на системі типів, звуженні, узагальненнях і модулі про TypeScript у Dynamics 365; відображені й умовні типи можна лишити до зустрічі з ними в коді бібліотек.",
        },
      },
      {
        course: "dynamics-crm",
        why: {
          en: "Now the platform itself: Dataverse tables, solutions and ALM, the SDK, plug-ins in the event pipeline, Custom APIs, integrations, form scripts and the security model. This is where the C#, patterns, SQL and JavaScript from the earlier stages turn into Dynamics 365 work.",
          uk: "Тепер сама платформа: таблиці Dataverse, рішення та ALM, SDK, плагіни в конвеєрі подій, Custom API, інтеграції, скрипти форм і модель безпеки. Саме тут C#, патерни, SQL і JavaScript із попередніх етапів перетворюються на роботу з Dynamics 365.",
        },
      },
      {
        course: "cybersecurity",
        why: {
          en: "You now know how the security model works; this course teaches you to keep a whole solution secure. It looks at Dynamics 365 the way an attacker does: XSS and injection in web resources and Liquid, CSP and other browser defences, Entra ID tokens and application users, secrets in Key Vault instead of code, Power Pages web roles and table permissions, plug-ins and custom APIs that don't escalate privileges, safe webhooks, poisoned packages and a safe pipeline, AI agents that can be talked into mistakes, auditing and incident response. Every practice is a small JavaScript tool for a real Dynamics situation, and the last module prepares you for the security questions of the interview.",
          uk: "Ви вже знаєте, як працює модель безпеки; цей курс навчить тримати в безпеці все рішення. Він дивиться на Dynamics 365 очима зловмисника: XSS та ін'єкції у веб-ресурсах і Liquid, CSP та інший захист у браузері, токени Entra ID і користувачі застосунків, секрети в Key Vault замість коду, веб-ролі й дозволи таблиць Power Pages, плагіни й custom API, що не підвищують привілеїв, безпечні вебхуки, отруєні пакети й безпечний конвеєр, ШІ-агенти, яких можна вмовити на помилку, аудит і реагування на інциденти. Кожна практика — невеликий інструмент на JavaScript для реальної ситуації в Dynamics, а останній модуль готує до питань з безпеки на співбесіді.",
        },
      },
      {
        course: "devops",
        why: {
          en: "Next, get your work to production. Start with CI/CD, Azure Pipelines and the module on DevOps for Dynamics 365: that is how solutions and plug-ins move from DEV to UAT and production without manual steps. Docker, Kubernetes, Terraform and monitoring matter most for the integrations and Azure services around Dynamics 365, and interviewers for Middle and Senior roles ask about them.",
          uk: "Далі доставте свою роботу в продакшн. Почніть із CI/CD, Azure Pipelines і модуля про DevOps для Dynamics 365: саме так рішення та плагіни переходять із DEV в UAT і продакшн без ручних кроків. Docker, Kubernetes, Terraform і моніторинг найпотрібніші для інтеграцій та сервісів Azure навколо Dynamics 365, і про них питають на співбесідах рівня Middle і Senior.",
        },
      },
      {
        course: "dotnet-interview",
        why: {
          en: "Before the interview, check the .NET side end to end: the typical Junior, Middle and Senior questions on the CLR, memory, async, collections, ASP.NET Core, databases and distributed systems, with model answers, quizzes and the coding tasks interviewers actually give. It turns what you learned in the C# and database stages into confident spoken answers.",
          uk: "Перед співбесідою перевірте .NET-частину від початку до кінця: типові питання рівнів Junior, Middle і Senior про CLR, пам'ять, async, колекції, ASP.NET Core, бази даних і розподілені системи зі зразковими відповідями, квізами та задачами з коду, які справді дають на співбесідах. Це перетворює знання з етапів C# і баз даних на впевнені відповіді вголос.",
        },
      },
      {
        course: "frontend-interview",
        why: {
          en: "Dynamics developers also own the client side: form scripts, web resources and PCF controls. This stage prepares you for the frontend questions of the interview.",
          uk: "Розробник Dynamics відповідає й за клієнтську частину: скрипти форм, веб-ресурси та PCF-контроли. Цей етап готує до frontend-питань співбесіди.",
        },
      },
      {
        course: "english-vocabulary",
        why: {
          en: "Before the grammar, build the words: the everyday and working vocabulary you need to talk to clients and colleagues, from meetings, deadlines and reports to emails, phone calls and small talk, with phrasal verbs, collocations and the difference between formal and informal English. It's the A2–B1 base that the two grammar courses build on.",
          uk: "Перед граматикою наберіть слів: повсякденна й робоча лексика, потрібна для розмов із клієнтами та колегами, від зустрічей, дедлайнів і звітів до листів, дзвінків і світських бесід, разом із фразовими дієсловами, колокаціями та різницею між офіційною й розмовною англійською. Це база рівня A2–B1, на якій будуються обидва курси граматики.",
        },
      },
      {
        course: "english-intermediate",
        why: {
          en: "Dynamics projects run in English: requirements, user stories, code reviews, stand-ups with clients and, often, the interview itself. This course gives you the B1–B2 grammar to write clear tickets and emails and to explain your work out loud, with exercises you can repeat and dialogues you answer by speaking.",
          uk: "Проєкти Dynamics ведуться англійською: вимоги, user stories, code review, стендапи з клієнтами і часто сама співбесіда. Цей курс дає граматику рівня B1–B2, щоб писати зрозумілі задачі й листи та пояснювати свою роботу вголос, із вправами, які можна повторювати, і діалогами, у яких ви відповідаєте голосом.",
        },
      },
      {
        course: "english-upper-intermediate",
        why: {
          en: "Then go further: upper-intermediate grammar lets you write precise specifications and incident reports, disagree politely in code reviews, report what a client asked for, and handle the formal English of contracts, solution documentation and senior-level interviews.",
          uk: "Далі — глибше: граматика рівня upper-intermediate дає змогу писати точні специфікації та звіти про інциденти, ввічливо не погоджуватися в code review, передавати, що просив клієнт, і впоратися з офіційною англійською договорів, документації рішень та співбесід на senior-позиції.",
        },
      },
    ],
    practiceSkills: ["dynamics-crm", "csharp", "sql", "html", "javascript", "typescript", "css", "git", "ci-cd", "web-security"],
  },
  {
    slug: "frontend-developer",
    title: { en: "Frontend Developer", uk: "Frontend-розробник" },
    summary: {
      en: "The route to a frontend developer role: Git, the way every team shares code, then the three layers of the web in the order the browser reads them: HTML for structure and accessibility, CSS for layout and themes, JavaScript for behaviour and the browser APIs, then TypeScript, which almost every modern frontend codebase is written in, then the logic and exact thinking behind every condition and every bug hunt, then the algorithms and design patterns that interviews test and that keep a growing interface maintainable, and finally the frontend interview itself and the English you'll use at work.",
      uk: "Шлях до ролі frontend-розробника: Git, яким кожна команда ділиться кодом, далі три шари вебу в тому порядку, в якому їх читає браузер: HTML для структури й доступності, CSS для розкладок і тем, JavaScript для поведінки та API браузера, далі TypeScript, яким написана майже кожна сучасна frontend-кодова база, далі логіка й точне мислення, на яких тримаються кожна умова й кожен пошук бага, далі алгоритми й патерни проєктування, які перевіряють на співбесідах і завдяки яким інтерфейс, що росте, лишається підтримуваним, і насамкінець сама frontend-співбесіда та англійська, якою ви користуватиметеся на роботі.",
    },
    outcomes: [
      {
        en: "Mark up pages and components in semantic, accessible HTML: landmarks, forms with validation and error messages, ARIA only where native elements fall short",
        uk: "Розмічати сторінки й компоненти семантичним, доступним HTML: орієнтири, форми з валідацією та повідомленнями про помилки, ARIA лише там, де нативних елементів не вистачає",
      },
      {
        en: "Build responsive layouts with Flexbox, Grid and container queries, and keep styles maintainable with variables, layers and dark themes",
        uk: "Будувати адаптивні розкладки на Flexbox, Grid і container queries та тримати стилі підтримуваними завдяки змінним, шарам і темним темам",
      },
      {
        en: "Explain how JavaScript runs: scope and closures, this, prototypes, the event loop, promises and async/await",
        uk: "Пояснювати, як виконується JavaScript: область видимості й замикання, this, прототипи, цикл подій, проміси та async/await",
      },
      {
        en: "Work with the browser: the DOM and events, forms, fetch, storage, workers, routing and offline work",
        uk: "Працювати з браузером: DOM і події, форми, fetch, сховища, воркери, маршрутизація та робота офлайн",
      },
      {
        en: "Write strict TypeScript: narrowing, discriminated unions, generics and validation of the data that comes from an API",
        uk: "Писати строгий TypeScript: звуження, розмічені об'єднання, узагальнення та перевірка даних, що приходять з API",
      },
      {
        en: "Keep pages fast and safe: Core Web Vitals, image loading, XSS and Content Security Policy",
        uk: "Тримати сторінки швидкими й безпечними: Core Web Vitals, завантаження зображень, XSS і Content Security Policy",
      },
      {
        en: "Reason precisely: simplify conditions, turn vague requirements into decision tables and state machines, and debug by testing hypotheses instead of guessing",
        uk: "Мислити точно: спрощувати умови, перетворювати розмиті вимоги на таблиці рішень і скінченні автомати та налагоджувати код, перевіряючи гіпотези, а не вгадуючи",
      },
      {
        en: "Choose the right data structure and algorithm, state its Big O, and solve the algorithmic interview task",
        uk: "Обирати правильні структуру даних і алгоритм, називати їхню складність Big O та розв'язувати алгоритмічну задачу на співбесіді",
      },
      {
        en: "Structure a growing interface with the classic patterns: Observer, Strategy, Command, Facade and Adapter",
        uk: "Структурувати інтерфейс, що росте, класичними патернами: Observer, Strategy, Command, Facade і Adapter",
      },
      {
        en: "Work in Git like a team member: branches, pull requests, rebase, merge conflicts and undoing mistakes",
        uk: "Працювати в Git як учасник команди: гілки, pull request, rebase, конфлікти злиття та скасування помилок",
      },
      {
        en: "Answer Junior, Middle and Senior frontend questions out loud, in English as well",
        uk: "Відповідати на frontend-питання рівнів Junior, Middle і Senior вголос, зокрема англійською",
      },
    ],
    steps: [
      {
        course: "git",
        why: {
          en: "Start with the tool every team uses from day one: commits, branches, pull requests, merge conflicts and undoing mistakes are part of every task. Focus on everyday work and team workflows such as GitHub flow and trunk-based development; the module on Git for Dynamics 365 can be skipped.",
          uk: "Почніть з інструмента, яким кожна команда користується з першого дня: коміти, гілки, pull request, конфлікти злиття та скасування помилок — частина кожної задачі. Зосередьтеся на щоденній роботі та командних процесах на кшталт GitHub flow і trunk-based development; модуль про Git для Dynamics 365 можна пропустити.",
        },
      },
      {
        course: "html",
        why: {
          en: "Every interface starts as markup, and frameworks still render HTML in the end. Learn semantic structure, forms and accessibility well: they decide whether a page works from the keyboard and with a screen reader, and interviewers ask about them more and more. The security and fast-loading modules pay off later; skip the Dynamics 365 module.",
          uk: "Кожен інтерфейс починається з розмітки, і фреймворки зрештою теж рендерять HTML. Добре опануйте семантичну структуру, форми та доступність: саме від них залежить, чи працює сторінка з клавіатури та з екранним читачем, і на співбесідах про це питають дедалі частіше. Модулі про безпеку та швидке завантаження знадобляться згодом; модуль про Dynamics 365 пропустіть.",
        },
      },
      {
        course: "css",
        why: {
          en: "Then make the markup look right on any screen. The cascade and specificity, the box model, Flexbox and Grid are what interviewers check first; responsive design, container queries, variables and themes are what the daily work is made of. Tailwind, Sass and the in-depth modules can follow once the basics feel natural; skip the Dynamics 365 module.",
          uk: "Далі зробіть так, щоб розмітка мала правильний вигляд на будь-якому екрані. Каскад і специфічність, блокова модель, Flexbox і Grid — те, що перевіряють на співбесіді першим; адаптивний дизайн, container queries, змінні й теми — те, з чого складається щоденна робота. Tailwind, Sass і поглиблені модулі можна взяти, коли основи стануть звичними; модуль про Dynamics 365 пропустіть.",
        },
      },
      {
        course: "javascript",
        why: {
          en: "Now the behaviour. This is the longest stage and the most important one: closures, this, prototypes, the event loop and async/await come up at every frontend interview, and the browser modules (DOM, events, fetch, storage, workers) are your everyday tools. The frontend architecture and testing modules lead on to the framework you'll use at work.",
          uk: "Тепер поведінка. Це найдовший і найважливіший етап: замикання, this, прототипи, цикл подій і async/await трапляються на кожній frontend-співбесіді, а модулі про браузер (DOM, події, fetch, сховища, воркери) — ваші щоденні інструменти. Модулі про frontend-архітектуру та тестування ведуть до фреймворку, з яким ви працюватимете.",
        },
      },
      {
        course: "typescript",
        why: {
          en: "Almost every React, Angular and Vue codebase today is TypeScript. Add types to the JavaScript you know: narrowing, discriminated unions and generics catch whole classes of bugs before the browser does, and the run-time safety module shows how to trust data from an API. Skip the Dynamics 365 module.",
          uk: "Майже кожна кодова база на React, Angular чи Vue сьогодні написана на TypeScript. Додайте типи до JavaScript, який уже знаєте: звуження, розмічені об'єднання й узагальнення ловлять цілі класи помилок ще до браузера, а модуль про безпеку під час виконання показує, як довіряти даним з API. Модуль про Dynamics 365 пропустіть.",
        },
      },
      {
        course: "logic-thinking",
        why: {
          en: "Before algorithms, train the reasoning itself. An interface is full of conditions and states: when a button is active, what to show while data loads, which combinations must never occur. This course teaches you to simplify conditions, replace a pile of flags with a state machine, and find a bug by hypotheses and bisection. Loop invariants and induction prepare you for the algorithms course, and the last module for thinking aloud in the interview. It's taught in English, with coding tasks in JavaScript.",
          uk: "Перед алгоритмами потренуйте саме мислення. Інтерфейс повен умов і станів: коли кнопка активна, що показувати, поки дані завантажуються, яких комбінацій не має бути ніколи. Курс учить спрощувати умови, замінювати купу прапорців скінченним автоматом і знаходити баг гіпотезами та бісекцією. Інваріанти циклів та індукція готують до курсу алгоритмів, а останній модуль — до міркувань уголос на співбесіді. Курс викладається англійською, задачі з кодом — на JavaScript.",
        },
      },
      {
        course: "algorithms",
        why: {
          en: "Most frontend interviews include an algorithmic task, and the same thinking keeps a long list, a search box or a tree of comments fast. Focus on complexity, arrays and strings, hash tables, sorting and searching, trees and graphs; dynamic programming can wait until you prepare for the interview. The course is written in C#, so pair it with the algorithms module of the JavaScript course.",
          uk: "Більшість frontend-співбесід мають алгоритмічну задачу, і те саме мислення тримає швидкими довгий список, рядок пошуку чи дерево коментарів. Зосередьтеся на складності, масивах і рядках, хеш-таблицях, сортуванні й пошуку, деревах і графах; динамічне програмування можна лишити до підготовки до співбесіди. Курс написано на C#, тож поєднуйте його з модулем про алгоритми з курсу JavaScript.",
        },
      },
      {
        course: "design-patterns",
        why: {
          en: "A growing interface needs structure. Observer is behind every event and store, Strategy and Command behind configurable UI, Facade and Adapter behind API clients. Take the first five modules, which don't depend on the language; the .NET and Dynamics 365 modules belong to other paths.",
          uk: "Інтерфейсу, що росте, потрібна структура. Observer стоїть за кожною подією та стором, Strategy й Command — за інтерфейсом, який можна налаштовувати, Facade й Adapter — за клієнтами API. Пройдіть перші п'ять модулів, які не залежать від мови; модулі про .NET і Dynamics 365 стосуються інших шляхів.",
        },
      },
      {
        course: "frontend-interview",
        why: {
          en: "Bring it all together before the interview: questions on HTML, CSS, JavaScript, TypeScript, browser APIs, frameworks, performance and networking for Junior, Middle and Senior roles, with the tricky expressions interviewers like to ask. It turns what you learned into confident spoken answers.",
          uk: "Зберіть усе разом перед співбесідою: питання про HTML, CSS, JavaScript, TypeScript, API браузера, фреймворки, продуктивність і мережу для рівнів Junior, Middle і Senior разом із каверзними виразами, які люблять давати на співбесідах. Це перетворює вивчене на впевнені відповіді вголос.",
        },
      },
      {
        course: "english-vocabulary",
        why: {
          en: "Before the grammar, build the words: the everyday and working vocabulary of a team, from meetings, deadlines and feedback to emails, chat messages and small talk, with phrasal verbs, collocations and formal and informal English. It's the A2–B1 base that the two grammar courses build on.",
          uk: "Перед граматикою наберіть слів: повсякденна й робоча лексика команди, від зустрічей, дедлайнів і фідбеку до листів, повідомлень у чатах і світських бесід, разом із фразовими дієсловами, колокаціями, офіційною та розмовною англійською. Це база рівня A2–B1, на якій будуються обидва курси граматики.",
        },
      },
      {
        course: "english-intermediate",
        why: {
          en: "Frontend work runs in English: tickets, design specs, pull request reviews, documentation and, often, the interview itself. This course gives you the B1–B2 grammar to write clear comments and messages and to explain your decisions out loud.",
          uk: "Frontend-робота ведеться англійською: задачі, специфікації дизайну, review pull request, документація і часто сама співбесіда. Цей курс дає граматику рівня B1–B2, щоб писати зрозумілі коментарі й повідомлення та пояснювати свої рішення вголос.",
        },
      },
      {
        course: "english-upper-intermediate",
        why: {
          en: "Then go further: upper-intermediate grammar lets you write precise bug reports and proposals, disagree politely in code reviews, and handle the English of senior-level interviews.",
          uk: "Далі — глибше: граматика рівня upper-intermediate дає змогу писати точні звіти про помилки та пропозиції, ввічливо не погоджуватися в code review і впоратися з англійською співбесід на senior-позиції.",
        },
      },
    ],
    practiceSkills: ["html", "css", "javascript", "typescript", "react", "browser-apis", "web-accessibility", "web-performance", "git"],
  },
  {
    slug: "backend-csharp-developer",
    title: { en: "Backend C# Developer", uk: "Backend-розробник на C#" },
    summary: {
      en: "The route to a .NET backend developer role: Git, the way every team shares and ships code, then C# from the first program to ASP.NET Core, then the depth below it: the CLR, memory, threads, async and reflection, then the logic and exact thinking behind every condition and every bug hunt, then the algorithms and data structures that every interview tests, the design patterns behind clean services, and the relational databases almost every backend keeps its data in, then DevOps: the containers, pipelines and cloud your services run on, and finally the .NET interview and the English you'll use at work.",
      uk: "Шлях до ролі backend-розробника на .NET: Git, яким кожна команда ділиться кодом і випускає його, далі C# від першої програми до ASP.NET Core, далі глибина під ним: CLR, пам'ять, потоки, async і рефлексія, далі логіка й точне мислення, на яких тримаються кожна умова й кожен пошук бага, далі алгоритми та структури даних, які перевіряють на кожній співбесіді, патерни проєктування, на яких тримаються чисті сервіси, і реляційні бази даних, у яких майже кожен backend зберігає дані, далі DevOps: контейнери, конвеєри та хмара, у яких працюють ваші сервіси, і насамкінець .NET-співбесіда та англійська, якою ви користуватиметеся на роботі.",
    },
    outcomes: [
      {
        en: "Write clean, tested C#: OOP, generics, LINQ, records, pattern matching and nullable reference types",
        uk: "Писати чистий, покритий тестами C#: ООП, узагальнення, LINQ, record, зіставлення зі зразком і nullable-типи посилань",
      },
      {
        en: "Build web APIs in ASP.NET Core with dependency injection, and test them with xUnit",
        uk: "Створювати web API на ASP.NET Core з dependency injection і тестувати їх за допомогою xUnit",
      },
      {
        en: "Explain what happens under the hood: the CLR, the stack and the heap, garbage collection, disposal and the thread pool",
        uk: "Пояснювати, що відбувається під капотом: CLR, стек і купа, збирання сміття, звільнення ресурсів і пул потоків",
      },
      {
        en: "Write correct concurrent code: tasks, async/await, locking and parallel programming without deadlocks or race conditions",
        uk: "Писати коректний конкурентний код: задачі, async/await, блокування та паралельне програмування без дедлоків і гонок",
      },
      {
        en: "Reason precisely: simplify conditions, turn vague requirements into decision tables and state machines, and debug by testing hypotheses instead of guessing",
        uk: "Мислити точно: спрощувати умови, перетворювати розмиті вимоги на таблиці рішень і скінченні автомати та налагоджувати код, перевіряючи гіпотези, а не вгадуючи",
      },
      {
        en: "Choose the right data structure and algorithm, state its Big O, and solve the algorithmic interview task",
        uk: "Обирати правильні структуру даних і алгоритм, називати їхню складність Big O та розв'язувати алгоритмічну задачу на співбесіді",
      },
      {
        en: "Structure services with the classic patterns and their .NET forms: DI, Repository, Unit of Work, decorators and strategies",
        uk: "Структурувати сервіси класичними патернами та їхніми формами в .NET: DI, Repository, Unit of Work, декоратори й стратегії",
      },
      {
        en: "Design schemas, write and tune SQL with joins, CTEs, window functions and indexes, and explain transactions and isolation levels",
        uk: "Проєктувати схеми, писати й оптимізувати SQL із з'єднаннями, CTE, віконними функціями та індексами, пояснювати транзакції та рівні ізоляції",
      },
      {
        en: "Ship services in containers through CI/CD pipelines, and keep them observable and secure in the cloud",
        uk: "Постачати сервіси в контейнерах через конвеєри CI/CD, стежити за ними та захищати їх у хмарі",
      },
      {
        en: "Work in Git like a team member: branches, pull requests, rebase, releases and hotfixes",
        uk: "Працювати в Git як учасник команди: гілки, pull request, rebase, релізи й hotfix",
      },
      {
        en: "Answer Junior, Middle and Senior .NET questions out loud, in English as well",
        uk: "Відповідати на .NET-питання рівнів Junior, Middle і Senior вголос, зокрема англійською",
      },
    ],
    steps: [
      {
        course: "git",
        why: {
          en: "Start with the tool every team uses from day one: commits, branches, pull requests, merge conflicts and undoing mistakes are part of every task, and Git Flow is how many .NET teams ship versioned releases and hotfixes. The module on Git for Dynamics 365 can be skipped.",
          uk: "Почніть з інструмента, яким кожна команда користується з першого дня: коміти, гілки, pull request, конфлікти злиття та скасування помилок — частина кожної задачі, а Git Flow — те, як багато .NET-команд випускають версійні релізи та hotfix. Модуль про Git для Dynamics 365 можна пропустити.",
        },
      },
      {
        course: "csharp",
        why: {
          en: "The core of the path. Go from types and loops through OOP, generics, LINQ and modern C# to the runtime, async/await and ASP.NET Core with dependency injection and xUnit tests. Every module has coding practice; do it, because interviews for backend roles almost always include live C#.",
          uk: "Серцевина шляху. Пройдіть від типів і циклів через ООП, узагальнення, LINQ і сучасний C# до середовища виконання, async/await та ASP.NET Core з dependency injection і тестами на xUnit. У кожному модулі є практика з коду; виконуйте її, адже співбесіди на backend-ролі майже завжди містять живе кодування на C#.",
        },
      },
      {
        course: "advanced-csharp",
        why: {
          en: "Then go below everyday C#. Middle and Senior interviews ask how the garbage collector, the thread pool and async/await really work, and production bugs come from exactly there: a leaked connection, a deadlock, a slow serializer. Take the modules on disposal and garbage collection, threads and locking, and streams and networking first; reflection, code generation and Span<T> can follow.",
          uk: "Далі опустіться нижче повсякденного C#. На співбесідах рівня Middle і Senior питають, як насправді працюють збирач сміття, пул потоків і async/await, і саме звідти беруться помилки в продакшні: з'єднання, що витікає, дедлок, повільний серіалізатор. Спершу пройдіть модулі про звільнення ресурсів і збирання сміття, потоки та блокування, потоки даних і мережу; рефлексію, генерацію коду та Span<T> можна взяти пізніше.",
        },
      },
      {
        course: "logic-thinking",
        why: {
          en: "Before algorithms, train the reasoning itself. Services are built of rules: who may do what, which order status may follow which, what a method promises its callers. This course teaches you to simplify conditions, close the gaps in requirements with decision tables, think in contracts and invariants, and debug by testing hypotheses, all of which the algorithms course relies on. It's taught in English. Eleven of the 63 practices are written in basic JavaScript; the ideas carry over to C#, and you can skip these tasks if you don't know the syntax.",
          uk: "Перед алгоритмами потренуйте саме мислення. Сервіси складаються з правил: хто що може робити, який статус замовлення може йти за яким, що метод обіцяє тим, хто його викликає. Курс учить спрощувати умови, закривати прогалини у вимогах таблицями рішень, мислити контрактами й інваріантами та налагоджувати код, перевіряючи гіпотези, а на це все спирається курс алгоритмів. Курс викладається англійською. 11 із 63 практик написано на базовому JavaScript; ідеї ті самі й для C#, а якщо синтаксис вам незнайомий, ці задачі можна пропустити.",
        },
      },
      {
        course: "algorithms",
        why: {
          en: "Every backend interview has an algorithmic task, and this course is written in C# with .NET collections throughout. The same knowledge decides whether an endpoint that groups a million rows answers in milliseconds or times out. Focus on complexity, hashing, sorting and searching, trees, heaps and graphs; dynamic programming can wait until interview preparation.",
          uk: "Кожна backend-співбесіда має алгоритмічну задачу, а цей курс написано на C# із колекціями .NET від початку до кінця. Ці самі знання вирішують, чи ендпоінт, що групує мільйон рядків, відповість за мілісекунди, чи впаде з тайм-аутом. Зосередьтеся на складності, хешуванні, сортуванні й пошуку, деревах, купах і графах; динамічне програмування можна лишити до підготовки до співбесіди.",
        },
      },
      {
        course: "design-patterns",
        why: {
          en: "With the language in hand, learn how to shape a service. Dependency injection, Repository and Unit of Work, decorators around handlers, factories and strategies are everywhere in ASP.NET Core code, and architecture questions come up at every Middle interview. Take the first six modules, ending with patterns in real .NET projects; the Dynamics 365 module belongs to another path.",
          uk: "Коли мова вже в руках, навчіться будувати сервіс. Dependency injection, Repository і Unit of Work, декоратори навколо обробників, фабрики й стратегії трапляються в коді ASP.NET Core на кожному кроці, а питання про архітектуру є на кожній співбесіді рівня Middle. Пройдіть перші шість модулів, аж до патернів у реальних .NET-проєктах; модуль про Dynamics 365 стосується іншого шляху.",
        },
      },
      {
        course: "databases",
        why: {
          en: "Almost every backend keeps its data in a relational database, and EF Core only hides the SQL until something gets slow. Learn joins, CTEs and window functions, schema design, indexes with EXPLAIN, and transactions with isolation levels; the NoSQL module shows when MongoDB is the better fit.",
          uk: "Майже кожен backend зберігає дані в реляційній базі, а EF Core ховає SQL лише доти, доки щось не почне гальмувати. Опануйте з'єднання, CTE й віконні функції, проєктування схеми, індекси з EXPLAIN і транзакції з рівнями ізоляції; модуль про NoSQL покаже, коли кращим вибором буде MongoDB.",
        },
      },
      {
        course: "devops",
        why: {
          en: "Then get your services to production. Start with Docker, Dockerfiles and CI/CD pipelines: that's how most teams build, test and deploy a .NET service. Kubernetes, the cloud, observability and the system design module matter most for Middle and Senior interviews; the Dynamics 365 module can be skipped.",
          uk: "Далі доставте свої сервіси в продакшн. Почніть із Docker, Dockerfile і конвеєрів CI/CD: саме так більшість команд збирає, тестує й розгортає .NET-сервіс. Kubernetes, хмара, спостережуваність і модуль про проєктування систем найважливіші для співбесід рівня Middle і Senior; модуль про Dynamics 365 можна пропустити.",
        },
      },
      {
        course: "system-design",
        why: {
          en: "Middle and Senior backend interviews almost always include a design round. Learn to turn a vague prompt into requirements and numbers, then choose caches, queues, replication and sharding for a reason: the building blocks behind every ASP.NET Core service at scale. Work through the case studies (payments, booking and the job scheduler are especially close to .NET work) and finish with the interview module and its mock interviews.",
          uk: "Співбесіди на backend рівня Middle і Senior майже завжди мають раунд з проєктування. Навчіться перетворювати розмиту постановку на вимоги й числа, а потім обирати кеші, черги, реплікацію та шардування з причиною: це будівельні блоки кожного ASP.NET Core-сервісу в масштабі. Пройдіть кейси (платежі, бронювання й планувальник задач особливо близькі до роботи на .NET) і завершіть модулем про співбесіду з пробними співбесідами.",
        },
      },
      {
        course: "dotnet-interview",
        why: {
          en: "Before the interview, check yourself end to end: the typical Junior, Middle and Senior questions on the CLR, memory, async, collections, ASP.NET Core, EF Core, databases and distributed systems, with model answers, quizzes and the coding tasks interviewers actually give.",
          uk: "Перед співбесідою перевірте себе від початку до кінця: типові питання рівнів Junior, Middle і Senior про CLR, пам'ять, async, колекції, ASP.NET Core, EF Core, бази даних і розподілені системи зі зразковими відповідями, квізами та задачами з коду, які справді дають на співбесідах.",
        },
      },
      {
        course: "english-vocabulary",
        why: {
          en: "Before the grammar, build the words: the everyday and working vocabulary of a team, from meetings, deadlines and reports to emails, calls and small talk, with phrasal verbs, collocations and formal and informal English. It's the A2–B1 base that the two grammar courses build on.",
          uk: "Перед граматикою наберіть слів: повсякденна й робоча лексика команди, від зустрічей, дедлайнів і звітів до листів, дзвінків і світських бесід, разом із фразовими дієсловами, колокаціями, офіційною та розмовною англійською. Це база рівня A2–B1, на якій будуються обидва курси граматики.",
        },
      },
      {
        course: "english-intermediate",
        why: {
          en: "Backend work runs in English: tickets, API documentation, pull request reviews, incident reports and, often, the interview itself. This course gives you the B1–B2 grammar to write clear comments and messages and to explain your decisions out loud.",
          uk: "Backend-робота ведеться англійською: задачі, документація API, review pull request, звіти про інциденти і часто сама співбесіда. Цей курс дає граматику рівня B1–B2, щоб писати зрозумілі коментарі й повідомлення та пояснювати свої рішення вголос.",
        },
      },
      {
        course: "english-upper-intermediate",
        why: {
          en: "Then go further: upper-intermediate grammar lets you write precise specifications and incident reports, disagree politely in code reviews, and handle the English of senior-level interviews.",
          uk: "Далі — глибше: граматика рівня upper-intermediate дає змогу писати точні специфікації та звіти про інциденти, ввічливо не погоджуватися в code review і впоратися з англійською співбесід на senior-позиції.",
        },
      },
    ],
    practiceSkills: ["csharp", "dotnet", "aspnet-core", "dotnet-async", "entity-framework", "sql", "design-patterns", "system-design", "docker", "git", "ci-cd"],
  },
  {
    slug: "backend-js-developer",
    title: { en: "Backend JS Developer", uk: "Backend-розробник на JS" },
    summary: {
      en: "The route to a Node.js backend developer role: Git, the way every team shares and ships code, then JavaScript in depth, above all the event loop, promises and async/await that every Node.js service runs on, then TypeScript, which most Node.js codebases are written in today, then the logic and exact thinking behind every condition and every bug hunt, then the algorithms and data structures that interviews test, the design patterns behind clean services, and the SQL and NoSQL databases your services keep their data in, then NestJS, the framework that puts all of it together into a structured service, then DevOps: containers, pipelines and the cloud, and finally the interview questions on JavaScript, TypeScript, NestJS, HTTP and APIs, and the English you'll use at work.",
      uk: "Шлях до ролі backend-розробника на Node.js: Git, яким кожна команда ділиться кодом і випускає його, далі глибокий JavaScript, передусім цикл подій, проміси та async/await, на яких працює кожен сервіс на Node.js, далі TypeScript, яким сьогодні написана більшість кодових баз на Node.js, далі логіка й точне мислення, на яких тримаються кожна умова й кожен пошук бага, далі алгоритми та структури даних, які перевіряють на співбесідах, патерни проєктування, на яких тримаються чисті сервіси, і SQL- та NoSQL-бази, у яких ваші сервіси зберігають дані, далі NestJS — фреймворк, що збирає все це в структурований сервіс, далі DevOps: контейнери, конвеєри та хмара, і насамкінець питання співбесіди про JavaScript, TypeScript, NestJS, HTTP та API, а також англійська, якою ви користуватиметеся на роботі.",
    },
    outcomes: [
      {
        en: "Explain how JavaScript runs on the server: the event loop, promises, async/await, cancellation, and error handling that doesn't crash the process",
        uk: "Пояснювати, як JavaScript виконується на сервері: цикл подій, проміси, async/await, скасування та обробка помилок, яка не валить процес",
      },
      {
        en: "Write modular, tested JavaScript: closures, classes, modules, generators and the habits of clean code",
        uk: "Писати модульний, покритий тестами JavaScript: замикання, класи, модулі, генератори та звички чистого коду",
      },
      {
        en: "Write strict TypeScript for services: typed async code and errors, discriminated unions, generics and validation of incoming requests",
        uk: "Писати строгий TypeScript для сервісів: типізований асинхронний код і помилки, розмічені об'єднання, узагальнення та перевірка вхідних запитів",
      },
      {
        en: "Explain how HTTP APIs work: REST, CORS, WebSocket, authentication and GraphQL",
        uk: "Пояснювати, як працюють HTTP API: REST, CORS, WebSocket, автентифікація та GraphQL",
      },
      {
        en: "Reason precisely: simplify conditions, turn vague requirements into decision tables and state machines, and debug by testing hypotheses instead of guessing",
        uk: "Мислити точно: спрощувати умови, перетворювати розмиті вимоги на таблиці рішень і скінченні автомати та налагоджувати код, перевіряючи гіпотези, а не вгадуючи",
      },
      {
        en: "Choose the right data structure and algorithm, state its Big O, and solve the algorithmic interview task",
        uk: "Обирати правильні структуру даних і алгоритм, називати їхню складність Big O та розв'язувати алгоритмічну задачу на співбесіді",
      },
      {
        en: "Structure services with the classic patterns: dependency injection, middleware chains, observers, facades and adapters",
        uk: "Структурувати сервіси класичними патернами: dependency injection, ланцюжки middleware, спостерігачі, фасади й адаптери",
      },
      {
        en: "Build REST APIs with NestJS: modules and dependency injection, DTO validation, guards with JWT and roles, interceptors, exception filters, configuration, and unit and e2e tests",
        uk: "Створювати REST API на NestJS: модулі та впровадження залежностей, валідація DTO, гарди з JWT і ролями, інтерсептори, фільтри винятків, конфігурація, модульні та e2e-тести",
      },
      {
        en: "Design schemas, write and tune SQL, choose between a relational database and MongoDB, and explain transactions and isolation levels",
        uk: "Проєктувати схеми, писати й оптимізувати SQL, обирати між реляційною базою та MongoDB, пояснювати транзакції та рівні ізоляції",
      },
      {
        en: "Ship services in containers through CI/CD pipelines, and keep them observable and secure in the cloud",
        uk: "Постачати сервіси в контейнерах через конвеєри CI/CD, стежити за ними та захищати їх у хмарі",
      },
      {
        en: "Work in Git like a team member: branches, pull requests, rebase, releases and hotfixes",
        uk: "Працювати в Git як учасник команди: гілки, pull request, rebase, релізи й hotfix",
      },
      {
        en: "Answer interview questions on JavaScript, TypeScript, HTTP and algorithms out loud, in English as well",
        uk: "Відповідати на питання співбесіди про JavaScript, TypeScript, HTTP та алгоритми вголос, зокрема англійською",
      },
    ],
    steps: [
      {
        course: "git",
        why: {
          en: "Start with the tool every team uses from day one: commits, branches, pull requests, merge conflicts and undoing mistakes are part of every task. Focus on everyday work and team workflows such as GitHub flow and trunk-based development; the module on Git for Dynamics 365 can be skipped.",
          uk: "Почніть з інструмента, яким кожна команда користується з першого дня: коміти, гілки, pull request, конфлікти злиття та скасування помилок — частина кожної задачі. Зосередьтеся на щоденній роботі та командних процесах на кшталт GitHub flow і trunk-based development; модуль про Git для Dynamics 365 можна пропустити.",
        },
      },
      {
        course: "javascript",
        why: {
          en: "The core of the path. Node.js is JavaScript outside the browser, so learn the language itself in depth: closures, this, prototypes and classes, and above all the event loop, promises, async/await and cancellation, which decide whether a service handles thousands of requests or blocks on one. The module on JavaScript on the server with Node.js, the testing modules and the practice gyms on async code and tests matter most; the DOM and browser modules can be skimmed.",
          uk: "Серцевина шляху. Node.js — це JavaScript поза браузером, тож вивчіть саму мову глибоко: замикання, this, прототипи й класи, а передусім цикл подій, проміси, async/await і скасування, від яких залежить, чи сервіс обробить тисячі запитів, чи заблокується на одному. Найважливіші — модуль про JavaScript на сервері з Node.js, модулі про тестування та тренажери з асинхронного коду й тестів; модулі про DOM і браузер можна переглянути побіжно.",
        },
      },
      {
        course: "typescript",
        why: {
          en: "Most Node.js codebases are TypeScript today, from Express apps to NestJS. Focus on narrowing, discriminated unions and generics, the module on typing async code and errors, and the run-time safety module: a service has to validate every request body it receives, because types are gone at run time. Skip the Dynamics 365 module.",
          uk: "Більшість кодових баз на Node.js сьогодні написані на TypeScript, від застосунків на Express до NestJS. Зосередьтеся на звуженні, розмічених об'єднаннях і узагальненнях, модулі про типізацію асинхронного коду та помилок і модулі про безпеку під час виконання: сервіс мусить перевіряти кожне тіло запиту, бо під час виконання типів уже немає. Модуль про Dynamics 365 пропустіть.",
        },
      },
      {
        course: "logic-thinking",
        why: {
          en: "Before algorithms, train the reasoning itself. Services are built of rules: who may do what, which order status may follow which, what an endpoint promises its clients. This course teaches you to simplify conditions, close the gaps in requirements with decision tables, think in contracts and invariants, and find a bug by hypotheses and bisection. The modules on programs and induction prepare you for the algorithms course, and the one on probability for retries, alarms and capacity estimates. It's taught in English, with coding tasks in JavaScript.",
          uk: "Перед алгоритмами потренуйте саме мислення. Сервіси складаються з правил: хто що може робити, який статус замовлення може йти за яким, що ендпоінт обіцяє клієнтам. Курс учить спрощувати умови, закривати прогалини у вимогах таблицями рішень, мислити контрактами й інваріантами та знаходити баг гіпотезами й бісекцією. Модулі про програми та індукцію готують до курсу алгоритмів, а модуль про ймовірності — до повторних запитів, сповіщень та оцінок навантаження. Курс викладається англійською, задачі з кодом — на JavaScript.",
        },
      },
      {
        course: "algorithms",
        why: {
          en: "Backend interviews include an algorithmic task, and the same knowledge decides whether an endpoint that merges or groups large lists blocks the event loop. Focus on complexity, hashing, sorting and searching, trees, heaps and graphs. The course is written in C#, so pair it with the algorithms module and gyms of the JavaScript course.",
          uk: "Backend-співбесіди містять алгоритмічну задачу, і ці самі знання вирішують, чи ендпоінт, що об'єднує або групує великі списки, заблокує цикл подій. Зосередьтеся на складності, хешуванні, сортуванні й пошуку, деревах, купах і графах. Курс написано на C#, тож поєднуйте його з модулем про алгоритми та тренажерами з курсу JavaScript.",
        },
      },
      {
        course: "design-patterns",
        why: {
          en: "With the language in hand, learn how to shape a service: middleware is a chain of responsibility, event emitters are Observer, API clients are facades and adapters, and NestJS is built on dependency injection. Take the first five modules, which don't depend on the language, and the module on patterns in real projects for DI, Repository and Unit of Work: it shows them in .NET, but Node.js frameworks use the same ideas. Skip the Dynamics 365 module.",
          uk: "Коли мова вже в руках, навчіться будувати сервіс: middleware — це ланцюжок обов'язків, емітери подій — Observer, клієнти API — фасади й адаптери, а NestJS побудовано на dependency injection. Пройдіть перші п'ять модулів, які не залежать від мови, і модуль про патерни в реальних проєктах заради DI, Repository та Unit of Work: він показує їх на .NET, але фреймворки Node.js використовують ті самі ідеї. Модуль про Dynamics 365 пропустіть.",
        },
      },
      {
        course: "databases",
        why: {
          en: "Your services keep their data in PostgreSQL, MySQL or MongoDB, and an ORM only hides the queries until something gets slow. Learn joins, CTEs and window functions, schema design, indexes with EXPLAIN and transactions; the last module compares SQL with MongoDB, which is common in Node.js projects.",
          uk: "Ваші сервіси зберігають дані в PostgreSQL, MySQL чи MongoDB, а ORM ховає запити лише доти, доки щось не почне гальмувати. Опануйте з'єднання, CTE й віконні функції, проєктування схеми, індекси з EXPLAIN і транзакції; останній модуль порівнює SQL із MongoDB, яку часто використовують у проєктах на Node.js.",
        },
      },
      {
        course: "nestjs",
        why: {
          en: "Now put it all together in NestJS, the framework many Node.js teams choose for large backends. NestJS gives your TypeScript a structure: modules and dependency injection (the patterns you just learned), validated DTOs, guards for authentication and roles, interceptors, exception filters, configuration, and repositories and transactions on top of the databases from the previous course. Every practice is a real Nest application that answers HTTP requests in your browser, and the last module prepares you for the NestJS questions of a backend interview.",
          uk: "Тепер зберіть усе разом у NestJS — фреймворку, який багато команд на Node.js обирають для великих backend-сервісів. NestJS дає вашому TypeScript структуру: модулі та впровадження залежностей (патерни, які ви щойно вивчили), перевірені DTO, гарди для автентифікації й ролей, інтерсептори, фільтри винятків, конфігурацію, а також репозиторії й транзакції поверх баз даних із попереднього курсу. Кожна практика — справжній застосунок на Nest, що відповідає на HTTP-запити у вашому браузері, а останній модуль готує до питань про NestJS на backend-співбесіді.",
        },
      },
      {
        course: "devops",
        why: {
          en: "Then get your services to production. Start with Docker, multi-stage Dockerfiles and CI/CD pipelines in GitHub Actions; caches, queues and observability come next. Kubernetes, the cloud and the system design module matter most for Middle and Senior interviews; the Dynamics 365 module can be skipped.",
          uk: "Далі доставте свої сервіси в продакшн. Почніть із Docker, багатоетапних Dockerfile і конвеєрів CI/CD у GitHub Actions; далі кеші, черги та спостережуваність. Kubernetes, хмара й модуль про проєктування систем найважливіші для співбесід рівня Middle і Senior; модуль про Dynamics 365 можна пропустити.",
        },
      },
      {
        course: "system-design",
        why: {
          en: "Middle and Senior backend interviews almost always include a design round. Learn to turn a vague prompt into requirements and numbers, then choose caches, queues, replication and sharding for a reason. The practices are JavaScript, so you build a hash ring, a rate limiter, an LRU cache and an idempotent consumer in the language you already use; the case studies and mock interviews prepare you for the round itself.",
          uk: "Співбесіди на backend рівня Middle і Senior майже завжди мають раунд з проєктування. Навчіться перетворювати розмиту постановку на вимоги й числа, а потім обирати кеші, черги, реплікацію та шардування з причиною. Практики написано на JavaScript, тож кільце хешування, лімітер частоти, LRU-кеш та ідемпотентного споживача ви будуєте мовою, якою вже користуєтеся; кейси й пробні співбесіди готують до самого раунду.",
        },
      },
      {
        course: "frontend-interview",
        why: {
          en: "The NestJS course ends with its own interview module; this course covers the rest of what a backend JavaScript interview asks: the JavaScript and TypeScript questions with their tricky expressions, the section on networking and the backend (HTTP, REST, CORS, WebSocket, authentication, GraphQL), algorithms, Git and testing. Skip the HTML, CSS and framework sections.",
          uk: "Курс NestJS завершується власним модулем про співбесіду, а цей охоплює решту того, що питають на backend-співбесіді з JavaScript: питання про JavaScript і TypeScript із каверзними виразами, розділ про мережу та backend (HTTP, REST, CORS, WebSocket, автентифікація, GraphQL), алгоритми, Git і тестування. Розділи про HTML, CSS і фреймворки пропустіть.",
        },
      },
      {
        course: "english-vocabulary",
        why: {
          en: "Before the grammar, build the words: the everyday and working vocabulary of a team, from meetings, deadlines and reports to emails, calls and small talk, with phrasal verbs, collocations and formal and informal English. It's the A2–B1 base that the two grammar courses build on.",
          uk: "Перед граматикою наберіть слів: повсякденна й робоча лексика команди, від зустрічей, дедлайнів і звітів до листів, дзвінків і світських бесід, разом із фразовими дієсловами, колокаціями, офіційною та розмовною англійською. Це база рівня A2–B1, на якій будуються обидва курси граматики.",
        },
      },
      {
        course: "english-intermediate",
        why: {
          en: "Backend work runs in English: tickets, API documentation, pull request reviews, incident reports and, often, the interview itself. This course gives you the B1–B2 grammar to write clear comments and messages and to explain your decisions out loud.",
          uk: "Backend-робота ведеться англійською: задачі, документація API, review pull request, звіти про інциденти і часто сама співбесіда. Цей курс дає граматику рівня B1–B2, щоб писати зрозумілі коментарі й повідомлення та пояснювати свої рішення вголос.",
        },
      },
      {
        course: "english-upper-intermediate",
        why: {
          en: "Then go further: upper-intermediate grammar lets you write precise specifications and incident reports, disagree politely in code reviews, and handle the English of senior-level interviews.",
          uk: "Далі — глибше: граматика рівня upper-intermediate дає змогу писати точні специфікації та звіти про інциденти, ввічливо не погоджуватися в code review і впоратися з англійською співбесід на senior-позиції.",
        },
      },
    ],
    practiceSkills: ["javascript", "typescript", "nodejs", "async-javascript", "event-loop", "express", "nestjs", "sql", "postgresql", "mongodb", "system-design", "docker", "git"],
  },
  {
    slug: "ai-engineer",
    title: { en: "AI Engineer", uk: "AI Engineer" },
    summary: {
      en: "The route to an AI Engineer role, the developer who turns models into working products: Git and Python first, then exact thinking and algorithms, the mathematics behind models, and the SQL and data analysis that feed them, then machine learning, deep learning and transformers, then the core of the job: LLM engineering, retrieval over your own data and AI agents, then DevOps, AI in production and system design, and finally the interview itself and the English you'll use at work.",
      uk: "Шлях до ролі AI Engineer — розробника, який перетворює моделі на робочі продукти: спершу Git і Python, далі точне мислення й алгоритми, математика, на якій тримаються моделі, та SQL і аналіз даних, що їх живлять, далі машинне навчання, глибоке навчання і трансформери, далі серцевина роботи: розробка з LLM, пошук у власних даних і ШІ-агенти, далі DevOps, ШІ в продакшні та проєктування систем, і насамкінець сама співбесіда та англійська, якою ви користуватиметеся на роботі.",
    },
    outcomes: [
      {
        en: "Write typed, tested Python and serve it as a web API",
        uk: "Писати типізований, покритий тестами Python і надавати його як веб-API",
      },
      {
        en: "Explain the linear algebra, probability and gradients behind a model",
        uk: "Пояснювати лінійну алгебру, ймовірності та градієнти, на яких тримається модель",
      },
      {
        en: "Query, clean and explore data with SQL, NumPy and pandas",
        uk: "Вибирати, очищати й досліджувати дані за допомогою SQL, NumPy і pandas",
      },
      {
        en: "Train a machine learning model, measure it honestly and spot overfitting and data leaks",
        uk: "Навчати модель машинного навчання, чесно вимірювати її якість і помічати перенавчання та витік даних",
      },
      {
        en: "Explain how a transformer works, and decide when to prompt, retrieve or fine-tune",
        uk: "Пояснювати, як працює трансформер, і вирішувати, коли досить промпта, коли потрібен пошук, а коли донавчання",
      },
      {
        en: "Build features on LLM APIs with structured output, tool calling and streaming",
        uk: "Створювати функції на API мовних моделей зі структурованим виводом, викликом інструментів і стримінгом",
      },
      {
        en: "Build search over your own documents that answers with citations",
        uk: "Створювати пошук у власних документах, який відповідає з посиланнями на джерела",
      },
      {
        en: "Design agents with safe tools, clear limits and human approval where it matters",
        uk: "Проєктувати агентів із безпечними інструментами, чіткими межами та підтвердженням людиною там, де це важливо",
      },
      {
        en: "Evaluate, deploy and monitor AI systems, and keep their cost, latency and security under control",
        uk: "Оцінювати, розгортати й моніторити ШІ-системи та тримати під контролем їхню вартість, затримку й безпеку",
      },
      {
        en: "Explain your design decisions in an interview, in English as well",
        uk: "Пояснювати свої проєктні рішення на співбесіді, зокрема англійською",
      },
    ],
    steps: [
      {
        course: "git",
        why: {
          en: "Start with the tool every team uses from day one: prompts, evaluation sets and pipelines are versioned and reviewed just like code. Focus on everyday work and team workflows; the module on Git for Dynamics 365 can be skipped.",
          uk: "Почніть з інструмента, яким кожна команда користується з першого дня: промпти, набори для оцінювання та конвеєри версіонують і переглядають так само, як код. Зосередьтеся на щоденній роботі та командних процесах; модуль про Git для Dynamics 365 можна пропустити.",
        },
      },
      {
        course: "python",
        why: {
          en: "The language of the whole path: the data, machine learning and LLM libraries are all used from Python. Typing, async code and web APIs matter as much as the basics, because an AI feature is also an ordinary service.",
          uk: "Мова всього шляху: бібліотеками для даних, машинного навчання та LLM користуються саме з Python. Типізація, асинхронний код і веб-API важливі не менше за основи, бо ШІ-функція — це ще й звичайний сервіс.",
        },
      },
      {
        course: "logic-thinking",
        why: {
          en: "Models answer with probabilities, not certainties, so train precise reasoning before the algorithms and the mathematics. The modules on probabilistic thinking, fallacies and biases, and debugging as science matter most here. The course is taught in English, with coding tasks in JavaScript.",
          uk: "Моделі відповідають імовірностями, а не гарантіями, тож перед алгоритмами й математикою потренуйте точне мислення. Тут найважливіші модулі про ймовірнісне мислення, хибні аргументи й упередження та налагодження як науку. Курс викладається англійською, задачі з кодом — на JavaScript.",
        },
      },
      {
        course: "algorithms",
        why: {
          en: "AI Engineer interviews usually include a coding task, and the same knowledge explains why comparing a query with every stored vector stops scaling. Focus on complexity, hashing, sorting, heaps and graphs. The course is written in C#; the ideas carry over to Python.",
          uk: "Співбесіди на AI Engineer зазвичай містять задачу з кодом, і ці самі знання пояснюють, чому порівняння запиту з кожним збереженим вектором перестає масштабуватися. Зосередьтеся на складності, хешуванні, сортуванні, купах і графах. Курс написано на C#, але ідеї переносяться на Python.",
        },
      },
      {
        course: "ai-math",
        why: {
          en: "Vectors, gradients and probability return in every course that follows: embeddings are vectors, training is gradient descent, and a model's output is a distribution. Learn them once, before they hide behind a library.",
          uk: "Вектори, градієнти та ймовірності повертаються в кожному наступному курсі: ембединги — це вектори, навчання — градієнтний спуск, а вихід моделі — розподіл. Опануйте їх один раз, перш ніж вони сховаються за бібліотекою.",
        },
      },
      {
        course: "databases",
        why: {
          en: "The data for a model usually lives in a database, and so do its results. Learn SELECT, joins, aggregation, window functions and indexes: the RAG course builds on them when it stores embeddings.",
          uk: "Дані для моделі зазвичай живуть у базі, як і результати її роботи. Опануйте SELECT, з'єднання, агрегацію, віконні функції та індекси: на них спирається курс про RAG, коли зберігає ембединги.",
        },
      },
      {
        course: "python-data-analysis",
        why: {
          en: "A model is only as good as its data. Before you train anything, learn to load, clean and question a dataset with NumPy and pandas.",
          uk: "Модель не буває кращою за свої дані. Перш ніж щось навчати, навчіться завантажувати, очищати й перевіряти набір даних за допомогою NumPy і pandas.",
        },
      },
      {
        course: "machine-learning",
        why: {
          en: "Many business tasks need a simple model, not an LLM. This course also gives you the habits every later one relies on: a baseline, separate test data and a metric chosen before the training.",
          uk: "Багатьом бізнес-задачам потрібна проста модель, а не LLM. Цей курс дає ще й звички, на які спираються всі наступні: базове рішення, окремі тестові дані та метрика, обрана до навчання.",
        },
      },
      {
        course: "deep-learning",
        why: {
          en: "Look inside the models you'll use every day. Once you know neural networks, embeddings and attention, the context window, the price of a token and fine-tuning stop being magic.",
          uk: "Зазирніть усередину моделей, якими користуватиметеся щодня. Коли ви знаєте нейронні мережі, ембединги та механізм уваги, контекстне вікно, ціна токена й донавчання перестають бути магією.",
        },
      },
      {
        course: "llm-engineering",
        why: {
          en: "The core of the job starts here: turning a model that writes text into a feature that returns reliable, structured results at a reasonable price.",
          uk: "Тут починається серцевина роботи: перетворити модель, яка пише текст, на функцію, що повертає надійний структурований результат за розумну ціну.",
        },
      },
      {
        course: "rag",
        why: {
          en: "A model doesn't know your company's documents. Retrieval gives it the right pages at the right moment, and it's one of the most common tasks of an AI Engineer.",
          uk: "Модель не знає документів вашої компанії. Пошук дає їй потрібні сторінки в потрібний момент, і це одна з найпоширеніших задач AI Engineer.",
        },
      },
      {
        course: "ai-agents",
        why: {
          en: "Tool calling and retrieval come together: an agent plans, acts and checks its own work. It comes after RAG because search is often an agent's first tool.",
          uk: "Виклик інструментів і пошук сходяться разом: агент планує, діє та перевіряє власну роботу. Курс іде після RAG, бо пошук часто є першим інструментом агента.",
        },
      },
      {
        course: "devops",
        why: {
          en: "An AI service ships like any other: in a container, through a pipeline, with monitoring. Focus on Docker, CI/CD with GitHub Actions, the cloud and observability; the Dynamics 365 module can be skipped.",
          uk: "ШІ-сервіс постачають так само, як будь-який інший: у контейнері, через конвеєр, із моніторингом. Зосередьтеся на Docker, CI/CD із GitHub Actions, хмарі та спостережуваності; модуль про Dynamics 365 можна пропустити.",
        },
      },
      {
        course: "ai-production",
        why: {
          en: "Then add what ordinary DevOps doesn't cover: the same prompt can give different answers, quality drifts without an error in the log, and users can attack the model with plain text. Evaluation is the skill that separates a demo from a product.",
          uk: "Далі додайте те, чого немає у звичайному DevOps: той самий промпт може дати різні відповіді, якість погіршується без жодної помилки в логах, а користувачі можуть атакувати модель звичайним текстом. Саме оцінювання відрізняє демо від продукту.",
        },
      },
      {
        course: "system-design",
        why: {
          en: "An AI feature lives inside a larger system. Learn to turn a vague prompt into requirements and numbers, and to use caches, queues and rate limits for a reason: slow, expensive model calls make them even more important. The practices are in JavaScript.",
          uk: "ШІ-функція живе всередині більшої системи. Навчіться перетворювати розмиту постановку на вимоги й числа та застосовувати кеші, черги й обмеження частоти з причиною: через повільні й дорогі виклики моделей вони ще важливіші. Практики написано на JavaScript.",
        },
      },
      {
        course: "ai-engineer-interview",
        why: {
          en: "Bring it all together for the interview: questions from every course on this path, the design of an AI system, and a clear story about what you've built.",
          uk: "Зберіть усе разом для співбесіди: питання з кожного курсу цього шляху, проєктування ШІ-системи та зрозуміла розповідь про те, що ви створили.",
        },
      },
      {
        course: "english-vocabulary",
        why: {
          en: "Before the grammar, build the words: the everyday and working vocabulary of a team, from meetings and deadlines to emails and calls. It's the A2–B1 base that the two grammar courses build on.",
          uk: "Перед граматикою наберіть слів: повсякденна й робоча лексика команди, від зустрічей і дедлайнів до листів і дзвінків. Це база рівня A2–B1, на якій будуються обидва курси граматики.",
        },
      },
      {
        course: "english-intermediate",
        why: {
          en: "AI moves fast, and its documentation, papers and model releases come out in English first. This course gives you the B1–B2 grammar to read them with confidence, and to write clear prompts and messages.",
          uk: "ШІ розвивається швидко, а документація, наукові статті й описи нових моделей спершу виходять англійською. Цей курс дає граматику рівня B1–B2, щоб упевнено їх читати та писати зрозумілі промпти й повідомлення.",
        },
      },
      {
        course: "english-upper-intermediate",
        why: {
          en: "Then go further: upper-intermediate grammar lets you explain uncertainty and trade-offs precisely, disagree politely, and handle the English of senior-level interviews.",
          uk: "Далі — глибше: граматика рівня upper-intermediate дає змогу точно пояснювати невизначеність і компроміси, ввічливо не погоджуватися та впоратися з англійською співбесід на senior-позиції.",
        },
      },
    ],
    // Only skills that already have interview tasks; add python, llm, machine-learning, etc. once they get some.
    practiceSkills: ["data-analysis", "sql", "postgresql", "algorithms", "system-design", "docker", "ci-cd", "git"],
  },
];
