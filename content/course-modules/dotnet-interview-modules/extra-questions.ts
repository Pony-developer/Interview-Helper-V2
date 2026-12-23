import { question } from "../frontend-interview-modules/quiz";
import type { ModuleDef } from "../types";
import { lecture, quiz } from "../advanced-csharp-modules/shared";

/**
 * Extra questions gathered from four Habr articles (a .NET cheat sheet, tricky C# and CLR questions,
 * "10 hard C# questions" and the 2025–2026 statistics of 9,247 technical interviews), keeping only those
 * the Junior, Middle and Senior modules don't already cover. One lecture with model answers,
 * then one quiz question per lecture question.
 */
export const extraQuestionsModule: ModuleDef = {
  slug: "extra-questions",
  title: { en: "More interview questions", uk: "Більше питань зі співбесід" },
  slides: [
    lecture("extra-questions", "Questions and answers", "Питання та відповіді"),
    quiz("extra-csharp-quiz", "C# and the CLR", "C# і CLR", [
      question(
        "x-ref-out-in",
        ["Which statements about `ref`, `out` and `in` parameters are true?", "Які твердження про параметри `ref`, `out` і `in` правильні?"],
        [
          ["The caller must assign a `ref` argument before the call", "Викликач мусить присвоїти аргумент `ref` до виклику"],
          ["A method can read an `out` parameter before assigning it", "Метод може читати параметр `out` до того, як присвоїть його"],
          ["A method must assign an `out` parameter before it returns", "Метод мусить присвоїти параметр `out` до повернення"],
          ["An `in` parameter passes a read-only reference, which avoids copying a large struct", "Параметр `in` передає посилання лише для читання, що позбавляє копіювання великої структури"],
        ],
        ["a", "c", "d"],
      ),
      question(
        "x-struct-self-field",
        ["`struct Node { int Value; Node Next; }` doesn't compile. Why?", "`struct Node { int Value; Node Next; }` не компілюється. Чому?"],
        [
          ["Structs can't have fields of a user-defined type", "Структури не можуть мати полів користувацького типу"],
          ["A struct is stored inline", "Структура зберігається вбудовано"],
          ["Structs can't have more than one field", "Структури не можуть мати більше одного поля"],
          ["The field has to be declared `Node? Next`, and then it compiles", "Поле треба оголосити як `Node? Next`, і тоді все скомпілюється"],
        ],
        "b",
        ["A struct is stored inline, so a field of its own type would make its size infinite", "Структура зберігається вбудовано, тож поле власного типу зробило б її розмір нескінченним"],
      ),
      question(
        "x-init-order",
        [
          "`Base` and `Derived` both have static initializers, a static constructor, instance field initializers and a constructor. What runs first on the first `new Derived()`?",
          "`Base` і `Derived` мають статичні ініціалізатори, статичний конструктор, ініціалізатори полів екземпляра й конструктор. Що виконується першим під час першого `new Derived()`?",
        ],
        [
          ["The `Base` static constructor", "Статичний конструктор `Base`"],
          ["The `Base` constructor body", "Тіло конструктора `Base`"],
          ["The `Derived` instance field initializers", "Ініціалізатори полів екземпляра `Derived`"],
          ["The `Derived` static members", "Статичні члени `Derived`"],
        ],
        "d",
        ["The `Derived` static field initializers and static constructor", "Ініціалізатори статичних полів і статичний конструктор `Derived`"],
      ),
      question(
        "x-delegate-namespace",
        ["Can you declare `delegate int GetValue();` directly in a namespace, outside any class?", "Чи можна оголосити `delegate int GetValue();` прямо в просторі імен, поза будь-яким класом?"],
        [
          ["Yes: a delegate declaration declares a type", "Так: оголошення делегата оголошує тип"],
          ["No: a delegate is a member, like a method or an event", "Ні: делегат — це член, як метод чи подія"],
          ["Only inside a static class", "Лише всередині статичного класу"],
          ["Only since C# 10, with file-scoped namespaces", "Лише починаючи з C# 10, з просторами імен на рівні файлу"],
        ],
        "a",
        ["Yes: a delegate declaration declares a type (a class derived from `MulticastDelegate`), and types can live in a namespace", "Так: оголошення делегата оголошує тип (клас, похідний від `MulticastDelegate`), а типи можуть жити в просторі імен"],
      ),
      question(
        "x-closure-display-class",
        ["How does a lambda get access to the locals `pass1` and `pass2` of the method that created it?", "Як лямбда отримує доступ до локальних змінних `pass1` і `pass2` методу, що її створив?"],
        [
          ["They are copied into the delegate's parameters", "Вони копіюються в параметри делегата"],
          ["The lambda reads the creating method's stack frame", "Лямбда читає кадр стека методу, що її створив"],
          ["The compiler moves them into fields of a generated class", "Компілятор переносить їх у поля згенерованого класу"],
          ["They are passed through the `state` (`obj`) argument of the callback", "Вони передаються через аргумент `state` (`obj`) зворотного виклику"],
        ],
        "c",
        ["The compiler moves them into fields of a generated class; the lambda becomes a method of that class", "Компілятор переносить їх у поля згенерованого класу; лямбда стає методом цього класу"],
      ),
      question(
        "x-bitwise-complement",
        ["What does `int a = -5; Console.WriteLine(~a);` print?", "Що виведе `int a = -5; Console.WriteLine(~a);`?"],
        [
          ["`5`", "`5`"],
          ["`-6`", "`-6`"],
          ["`-4`", "`-4`"],
          ["`4`", "`4`"],
        ],
        "d",
      ),
      question(
        "x-type-object-pointer",
        [
          "A type object has its own type object pointer, just like any heap object. Where does it point?",
          "Об'єкт-тип має власний вказівник на об'єкт-тип, як і будь-який об'єкт у купі. Куди він указує?",
        ],
        [
          ["To the type object of the base class", "На об'єкт-тип базового класу"],
          ["To the type object of `System.Type`", "На об'єкт-тип `System.Type`"],
          ["It is always `null`", "Він завжди `null`"],
          ["To the sync block table", "На таблицю блоків синхронізації"],
        ],
        "b",
        ["To the type object of `System.Type` (`RuntimeType`), whose own pointer points to itself", "На об'єкт-тип `System.Type` (`RuntimeType`), чий власний вказівник указує сам на себе"],
      ),
      question(
        "x-appdomains",
        ["Which statements about application domains are true?", "Які твердження про домени застосунку правильні?"],
        [
          ["In .NET Framework an AppDomain isolated assemblies inside one process and could be unloaded", "У .NET Framework AppDomain ізолював збірки всередині одного процесу й міг бути вивантажений"],
          ["In .NET 5+ `AppDomain.CreateDomain` throws `PlatformNotSupportedException`", "У .NET 5+ `AppDomain.CreateDomain` кидає `PlatformNotSupportedException`"],
          ["A collectible `AssemblyLoadContext` loads and unloads plugins in modern .NET", "Collectible `AssemblyLoadContext` завантажує й вивантажує плагіни в сучасному .NET"],
          ["Modern .NET creates one AppDomain per thread", "Сучасний .NET створює один AppDomain на кожен потік"],
        ],
        ["a", "b", "c"],
      ),
      question(
        "x-gc-collect",
        ["When does calling `GC.Collect()` make sense?", "Коли виклик `GC.Collect()` має сенс?"],
        [
          ["After every HTTP request, to keep memory low", "Після кожного HTTP-запиту, щоб тримати пам'ять низькою"],
          ["In a test or benchmark that measures memory or checks finalizers", "У тесті чи бенчмарку, що вимірює пам'ять або перевіряє фіналізатори"],
          ["After a one-off event that freed a lot of long-lived memory, when a pause doesn't matter", "Після разової події, що звільнила багато довгоживучої пам'яті, коли пауза не заважає"],
          ["To compact the LOH once with `GCLargeObjectHeapCompactionMode.CompactOnce`", "Щоб один раз ущільнити LOH з `GCLargeObjectHeapCompactionMode.CompactOnce`"],
        ],
        ["b", "c", "d"],
      ),
    ]),
    quiz("extra-systems-quiz", "Systems, networks and databases", "Системи, мережі та бази даних", [
      question(
        "x-process-thread",
        ["Which statements about processes and threads are true?", "Які твердження про процеси й потоки правильні?"],
        [
          ["Threads of one process share its memory, but each has its own stack", "Потоки одного процесу ділять його пам'ять, але кожен має власний стек"],
          ["Processes have separate address spaces and talk through IPC", "Процеси мають окремі адресні простори й спілкуються через IPC"],
          ["Each thread has its own copy of the heap", "Кожен потік має власну копію купи"],
          ["An unhandled exception on any thread ends a .NET process", "Необроблений виняток у будь-якому потоці завершує процес .NET"],
        ],
        ["a", "b", "d"],
      ),
      question(
        "x-zombie",
        ["What is a zombie process?", "Що таке процес-зомбі?"],
        [
          ["A process stuck in an endless loop that uses 100% CPU", "Процес, що застряг у нескінченному циклі й використовує 100% CPU"],
          ["A process that ignores `SIGTERM`", "Процес, що ігнорує `SIGTERM`"],
          ["An exited process whose parent hasn't read its exit status", "Завершений процес, код завершення якого батько ще не прочитав"],
          ["A child process whose parent has died", "Дочірній процес, батько якого помер"],
        ],
        "c",
        ["An exited process whose parent hasn't read its exit status, so it still holds a PID", "Завершений процес, код завершення якого батько ще не прочитав, тож він досі тримає PID"],
      ),
      question(
        "x-ip-routing",
        ["A router's table has routes for `10.0.0.0/8`, `10.1.0.0/16` and `0.0.0.0/0`. Which route does a packet to `10.1.2.3` take?", "У таблиці маршрутизатора є маршрути для `10.0.0.0/8`, `10.1.0.0/16` і `0.0.0.0/0`. Яким маршрутом піде пакет на `10.1.2.3`?"],
        [
          ["`10.1.0.0/16`: the longest matching prefix wins", "`10.1.0.0/16`: перемагає найдовший префікс, що збігається"],
          ["`10.0.0.0/8`: the first matching route wins", "`10.0.0.0/8`: перемагає перший маршрут, що збігається"],
          ["`0.0.0.0/0`: the default route is always used", "`0.0.0.0/0`: маршрут за замовчуванням використовується завжди"],
          ["The packet is sent along all matching routes", "Пакет надсилається всіма маршрутами, що збігаються"],
        ],
        "a",
      ),
      question(
        "x-rest-graphql",
        ["Which statements about REST and GraphQL are true?", "Які твердження про REST і GraphQL правильні?"],
        [
          ["In GraphQL the client chooses the fields it gets back, nested data included", "У GraphQL клієнт обирає поля, які отримає, разом із вкладеними даними"],
          ["HTTP caching and CDNs work out of the box with REST GET requests", "HTTP-кешування та CDN одразу працюють із GET-запитами REST"],
          ["GraphQL removes the risk of N+1 queries on the server", "GraphQL усуває ризик N+1 запитів на сервері"],
          ["A GraphQL API usually needs limits on query depth and complexity", "API на GraphQL зазвичай потребує обмежень глибини та складності запитів"],
        ],
        ["a", "b", "d"],
      ),
      question(
        "x-pg-locks",
        ["Which PostgreSQL lock conflicts even with a plain `SELECT`?", "Яке блокування PostgreSQL конфліктує навіть зі звичайним `SELECT`?"],
        [
          ["`ROW EXCLUSIVE`, taken by `UPDATE`", "`ROW EXCLUSIVE`, яке бере `UPDATE`"],
          ["`ACCESS EXCLUSIVE`, taken by `DROP`", "`ACCESS EXCLUSIVE`, яке бере `DROP`"],
          ["`SHARE UPDATE EXCLUSIVE`, taken by `VACUUM`", "`SHARE UPDATE EXCLUSIVE`, яке бере `VACUUM`"],
          ["`FOR SHARE`, taken on rows", "`FOR SHARE`, яке береться на рядки"],
        ],
        "b",
        ["`ACCESS EXCLUSIVE`, taken by `DROP`, `TRUNCATE` and most `ALTER TABLE`", "`ACCESS EXCLUSIVE`, яке беруть `DROP`, `TRUNCATE` і більшість `ALTER TABLE`"],
      ),
    ]),
    quiz("extra-process-quiz", "Testing, process and teamwork", "Тестування, процес і робота в команді", [
      question(
        "x-testing-types",
        ["After a bug fix, the team re-runs the existing test suite to make sure nothing else broke. What is this called?", "Після виправлення помилки команда повторно запускає наявні тести, щоб переконатися, що більше нічого не зламалося. Як це називається?"],
        [
          ["Smoke testing", "Димове тестування"],
          ["Stress testing", "Стрес-тестування"],
          ["Acceptance testing", "Приймальне тестування"],
          ["Regression testing", "Регресійне тестування"],
        ],
        "d",
      ),
      question(
        "x-test-design",
        ["A field accepts ages from 18 to 65. Which inputs does boundary value analysis pick?", "Поле приймає вік від 18 до 65. Які значення обирає аналіз граничних значень?"],
        [
          ["Any one value from 18 to 65", "Будь-яке одне значення від 18 до 65"],
          ["0 and 100", "0 і 100"],
          ["17, 18, 65 and 66", "17, 18, 65 і 66"],
          ["Every value from 18 to 65", "Кожне значення від 18 до 65"],
        ],
        "c",
      ),
      question(
        "x-git-basics",
        ["Which statements about Git are true?", "Які твердження про Git правильні?"],
        [
          ["`git pull` is `git fetch` followed by a merge (or a rebase)", "`git pull` — це `git fetch`, після якого йде злиття (або rebase)"],
          ["`git revert` creates a new commit that undoes an old one, so it is safe on shared branches", "`git revert` створює новий коміт, що скасовує старий, тож він безпечний на спільних гілках"],
          ["`git fetch` overwrites your local branch with the remote one", "`git fetch` перезаписує вашу локальну гілку віддаленою"],
          ["Rebasing commits that others already have rewrites shared history", "Rebase комітів, які вже є в інших, переписує спільну історію"],
        ],
        ["a", "b", "d"],
      ),
      question(
        "x-sdlc",
        ["Which statements about SDLC models are true?", "Які твердження про моделі SDLC правильні?"],
        [
          ["Waterfall goes through the phases once, so late changes are expensive", "Каскадна модель проходить фази один раз, тож пізні зміни коштують дорого"],
          ["Scrum works in time-boxed sprints", "Scrum працює спринтами фіксованої тривалості"],
          ["Kanban uses a continuous flow with WIP limits", "Kanban використовує безперервний потік з обмеженнями WIP"],
          ["Agile models skip the testing phase", "Agile-моделі пропускають фазу тестування"],
        ],
        ["a", "b", "c"],
      ),
      question(
        "x-team-conflict",
        ["Which elements make a strong answer to \"Tell us about a conflict in your team\"?", "Що робить відповідь на «Розкажіть про конфлікт у команді» сильною?"],
        [
          ["Saying you have never had a conflict", "Сказати, що конфліктів у вас ніколи не було"],
          ["A real work disagreement told with STAR: situation, task, action, result", "Справжня робоча розбіжність, розказана за STAR: ситуація, задача, дія, результат"],
          ["Moving the argument to facts: data, a prototype, agreed criteria", "Переведення суперечки у факти: дані, прототип, погоджені критерії"],
          ["Committing to the final decision, even if it wasn't yours", "Виконання остаточного рішення, навіть якщо воно не ваше"],
        ],
        ["b", "c", "d"],
      ),
    ]),
    quiz("extra-infra-tasks-quiz", "Infrastructure and coding tasks", "Інфраструктура та задачі на код", [
      question(
        "x-k8s-architecture",
        ["Which Kubernetes component picks the node a new pod runs on?", "Який компонент Kubernetes обирає вузол, на якому запуститься новий под?"],
        [
          ["`kubelet`", "`kubelet`"],
          ["`etcd`", "`etcd`"],
          ["`kube-scheduler`", "`kube-scheduler`"],
          ["`kube-proxy`", "`kube-proxy`"],
        ],
        "c",
      ),
      question(
        "x-terraform",
        ["Which statements about Terraform are true?", "Які твердження про Terraform правильні?"],
        [
          ["`terraform plan` shows the changes before `terraform apply` makes them", "`terraform plan` показує зміни, перш ніж `terraform apply` їх внесе"],
          ["The state file maps the code to real resources and should be stored remotely with locking", "Файл стану зіставляє код зі справжніми ресурсами, і його варто зберігати віддалено з блокуванням"],
          ["Providers such as `azurerm` and `aws` talk to the cloud APIs", "Провайдери, як-от `azurerm` і `aws`, працюють з API хмар"],
          ["Terraform scripts are imperative: you list the API calls in order", "Скрипти Terraform імперативні: ви перелічуєте виклики API по черзі"],
        ],
        ["a", "b", "c"],
      ),
      question(
        "x-prometheus",
        ["How does Prometheus usually collect metrics from a service?", "Як Prometheus зазвичай збирає метрики із сервісу?"],
        [
          ["It reads the service's log files", "Він читає файли логів сервісу"],
          ["It scrapes an HTTP endpoint", "Опитує HTTP-ендпоінт"],
          ["The service writes directly to Grafana", "Сервіс пише безпосередньо в Grafana"],
          ["It attaches a debugger to the process", "Він підключає налагоджувач до процесу"],
        ],
        "b",
        ["It scrapes the service's `/metrics` HTTP endpoint at a fixed interval", "Він забирає дані з HTTP-кінцевої точки `/metrics` сервісу з фіксованим інтервалом"],
      ),
      question(
        "x-rand3",
        ["Which `Rand3()` built on `Rand2()` returns 0, 1 and 2 with equal probability?", "Який `Rand3()` на основі `Rand2()` повертає 0, 1 і 2 з однаковою ймовірністю?"],
        [
          ["`return Rand2() + Rand2();`", "`return Rand2() + Rand2();`"],
          ["`return (2 * Rand2() + Rand2()) % 3;`", "`return (2 * Rand2() + Rand2()) % 3;`"],
          ["`return Rand2() * 2;`", "`return Rand2() * 2;`"],
          ["`2 * Rand2() + Rand2()`, retried on 3", "`2 * Rand2() + Rand2()` з повтором на 3"],
        ],
        "d",
        ["Compute `r = 2 * Rand2() + Rand2()` and retry while `r == 3`", "Обчислити `r = 2 * Rand2() + Rand2()` і повторювати, поки `r == 3`"],
      ),
      question(
        "x-reverse-list",
        ["What do time and extra memory look like for the iterative reversal of a singly linked list?", "Які час і додаткова пам'ять в ітеративного розвороту однозв'язного списку?"],
        [
          ["O(n) time, O(1) extra memory", "O(n) часу, O(1) додаткової пам'яті"],
          ["O(n) time, O(n) extra memory for a copy of the list", "O(n) часу, O(n) додаткової пам'яті на копію списку"],
          ["O(n²) time, O(1) extra memory", "O(n²) часу, O(1) додаткової пам'яті"],
          ["O(n log n) time, O(log n) extra memory", "O(n log n) часу, O(log n) додаткової пам'яті"],
        ],
        "a",
      ),
    ]),
  ],
};
