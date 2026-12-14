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
      en: "The route to a Dynamics 365 and Power Platform developer role: first Git and Git Flow, the way the team shares and ships code, then the C# that plugins and custom APIs are written in and how it works under the hood, then the algorithms and data structures that every interview tests and that keep code fast, then the design patterns that shape well-built code, the relational thinking behind Dataverse tables, relationships and queries, then the HTML that web resources and portals are built of, the JavaScript they run on and the CSS that makes them look right, and the TypeScript that PCF controls and typed form scripts are written in, then the platform itself: plug-ins, solutions, integrations and security, and finally DevOps: the pipelines and cloud that take your work to production.",
      uk: "Шлях до ролі розробника Dynamics 365 і Power Platform: спершу Git і Git Flow, якими команда ділиться кодом і випускає його, далі C#, яким пишуть плагіни та custom API, і те, як він працює під капотом, далі алгоритми та структури даних, які перевіряють на кожній співбесіді й завдяки яким код працює швидко, далі патерни проєктування, з яких складається добре збудований код, реляційне мислення, на якому тримаються таблиці, зв'язки та запити Dataverse, далі HTML, з якого складаються веб-ресурси й портали, JavaScript, на якому вони працюють, і CSS, який дає їм вигляд, а також TypeScript, яким пишуть PCF-контроли й типізовані скрипти форм, далі сама платформа: плагіни, рішення, інтеграції та безпека, і насамкінець DevOps: конвеєри та хмара, які доставляють вашу роботу в продакшн.",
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
    practiceSkills: ["dynamics-crm", "csharp", "sql", "html", "javascript", "typescript", "css", "git", "ci-cd"],
  },
];
