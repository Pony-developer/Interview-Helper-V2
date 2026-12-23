import { question } from "../frontend-interview-modules/quiz";
import type { ModuleDef } from "../types";
import { crmChangesPractice, crmPluginPractice, crmRetryPractice } from "./dynamics-practices";

/**
 * Patterns and practices that are specific to Dynamics 365 / Dataverse: client-script namespacing and form scripts,
 * plug-in design, data access, integration and configuration, and the platform's own anti-patterns.
 * Builds on the "patterns-in-dynamics" lecture of the in-practice module.
 */
export const dynamicsModule: ModuleDef = {
  slug: "dynamics",
  title: { en: "Dynamics 365: patterns and practices", uk: "Dynamics 365: патерни та практики" },
  slides: [
    { kind: "lecture", slug: "crm-js-namespacing", title: { en: "Client scripts: the namespacing pattern", uk: "Клієнтські скрипти: патерн просторів імен" } },
    { kind: "lecture", slug: "crm-form-scripts", title: { en: "Form scripts: formContext, events and the Web API", uk: "Скрипти форм: formContext, події та Web API" } },
    {
      kind: "quiz",
      slug: "crm-client-quiz",
      title: { en: "Quiz: Client-side patterns", uk: "Квіз «Патерни на клієнті»" },
      questions: [
        question(
          "collision",
          [
            "Two JavaScript web resources on the account form both declare a global `function onLoad(executionContext)`. What happens?",
            "Два JavaScript веб-ресурси на формі account обидва оголошують глобальну `function onLoad(executionContext)`. Що станеться?",
          ],
          [
            ["Dynamics renames one of them automatically", "Dynamics автоматично перейменує одну з них"],
            ["The form fails to load with a clear error", "Форма не завантажиться й покаже зрозумілу помилку"],
            ["The one loaded last silently replaces the other", "Завантажена останньою мовчки замінює іншу"],
            ["Each library keeps its own copy, because every web resource runs in its own scope", "Кожна бібліотека має свою копію, бо кожен веб-ресурс виконується у власній області видимості"],
          ],
          "c",
          [
              "The library loaded last silently replaces the other function, and both handlers end up calling the same code",
              "Бібліотека, завантажена останньою, тихо замінить іншу функцію, і обидва обробники викликатимуть той самий код",
            ],
        ),
        question(
          "namespace",
          ["Which handler name follows the namespacing pattern for a publisher with the prefix `contoso`?", "Яка назва обробника відповідає патерну просторів імен для видавця з префіксом `contoso`?"],
          [
            ["`onLoad`", "`onLoad`"],
            ["`Contoso.Account.Form.onLoad`", "`Contoso.Account.Form.onLoad`"],
            ["`window.onLoad_account`", "`window.onLoad_account`"],
            ["`Xrm.Page.onLoad`", "`Xrm.Page.onLoad`"],
          ],
          "b",
        ),
        question(
          "revealing",
          [
            "`Contoso.Account.Form = (function () { var FIELD = \"creditlimit\"; function toggle(fc) { … } function onLoad(ctx) { … } return { onLoad: onLoad }; })();` What does the immediately invoked function give you?",
            "`Contoso.Account.Form = (function () { var FIELD = \"creditlimit\"; function toggle(fc) { … } function onLoad(ctx) { … } return { onLoad: onLoad }; })();` Що дає функція, яку викликають одразу?",
          ],
          [
            ["Private helpers and one public function, `onLoad`", "Приватні помічники й одна публічна функція `onLoad`"],
            ["Faster script loading", "Швидше завантаження скрипта"],
            ["Access to `Xrm.Page` without passing the execution context", "Доступ до `Xrm.Page` без передавання контексту виконання"],
            ["Nothing: it's the same as declaring the functions globally", "Нічого: це те саме, що оголосити функції глобально"],
          ],
          "a",
          [
              "Private helpers and constants that nothing outside can see or overwrite, and a small public API: only `onLoad` is reachable",
              "Приватні допоміжні функції й константи, яких ніхто ззовні не бачить і не перезапише, та маленький публічний API: доступна лише `onLoad`",
            ],
        ),
        question(
          "formcontext",
          ["Which of these are good practices in form scripts? Choose all that apply.", "Що з цього — добрі практики в скриптах форм? Оберіть усе, що підходить."],
          [
            [
              "Tick \"Pass execution context as first parameter\" and get `formContext` with `executionContext.getFormContext()`",
              "Увімкнути «Pass execution context as first parameter» і отримувати `formContext` через `executionContext.getFormContext()`",
            ],
            ["Use `Xrm.Page` because it works on every form", "Використовувати `Xrm.Page`, бо він працює на кожній формі"],
            ["Call `Xrm.WebApi` and handle the returned Promise instead of a synchronous `XMLHttpRequest`", "Викликати `Xrm.WebApi` й обробляти Promise, а не синхронний `XMLHttpRequest`"],
            ["Hide fields by changing the page's DOM with `document.getElementById`", "Ховати поля, змінюючи DOM сторінки через `document.getElementById`"],
          ],
          ["a", "c"],
        ),
        question(
          "setvalue",
          [
            "A script calls `formContext.getAttribute(\"creditlimit\").setValue(0)`. Another handler is registered on the OnChange of `creditlimit`. Does it run?",
            "Скрипт викликає `formContext.getAttribute(\"creditlimit\").setValue(0)`. На OnChange поля `creditlimit` зареєстровано інший обробник. Чи він спрацює?",
          ],
          [
            ["Yes, always", "Так, завжди"],
            ["No", "Ні"],
            ["Only on the Create form", "Лише на формі створення"],
            ["Only if the field is required", "Лише якщо поле обов'язкове"],
          ],
          "b",
          ["No: `setValue` doesn't raise OnChange; call `fireOnChange()` if the subscribers must react", "Ні: `setValue` не викликає OnChange; викличте `fireOnChange()`, якщо підписники мають зреагувати"],
        ),
      ],
    },
    { kind: "lecture", slug: "crm-plugin-practices", title: { en: "Plug-ins: stateless, guarded and thin", uk: "Плагіни: без стану, із захистом і тонкі" } },
    crmPluginPractice,
    { kind: "lecture", slug: "crm-data-access", title: { en: "Data access on Dataverse: Repository, Query Object, Unit of Work", uk: "Доступ до даних у Dataverse: Repository, Query Object, Unit of Work" } },
    crmChangesPractice,
    { kind: "lecture", slug: "crm-integration-patterns", title: { en: "Integration and configuration patterns", uk: "Патерни інтеграції та конфігурації" } },
    crmRetryPractice,
    { kind: "lecture", slug: "crm-anti-patterns", title: { en: "Dynamics 365 anti-patterns", uk: "Антипатерни Dynamics 365" } },
    {
      kind: "quiz",
      slug: "crm-server-quiz",
      title: { en: "Quiz: Dynamics 365 on the server", uk: "Квіз «Dynamics 365 на сервері»" },
      questions: [
        question(
          "stateless",
          [
            "A plug-in class keeps `private Entity currentAccount;` and sets it in `Execute`. Why is that a bug?",
            "Клас плагіна має поле `private Entity currentAccount;` і заповнює його в `Execute`. Чому це помилка?",
          ],
          [
            ["Fields are not allowed in classes that implement `IPlugin`", "У класах, що реалізують `IPlugin`, поля заборонені"],
            ["One instance is reused, so operations share the field", "Екземпляр використовується повторно, тож поле спільне"],
            ["It makes the assembly too large to register", "Через це збірка завелика для реєстрації"],
            ["It isn't a bug if the field is `private`", "Це не помилка, якщо поле `private`"],
          ],
          "b",
          [
              "The platform caches and reuses one plug-in instance, possibly on several threads at once, so two operations can overwrite each other's data",
              "Платформа кешує й повторно використовує один екземпляр плагіна, можливо, у кількох потоках одночасно, тож дві операції можуть перезаписати дані одна одної",
            ],
        ),
        question(
          "preop",
          [
            "A PreOperation plug-in on Update of account must set `new_segment` from the revenue. What's the right way?",
            "Плагін PreOperation на Update рахунку має встановити `new_segment` за доходом. Як правильно?",
          ],
          [
            ["Call `service.Update(account)` with the new value at the end of `Execute`", "Викликати `service.Update(account)` з новим значенням наприкінці `Execute`"],
            ["Set `target[\"new_segment\"] = …` on the Target", "Встановити `target[\"new_segment\"] = …` у Target"],
            ["Register a second plug-in in PostOperation that retrieves the record and updates it", "Зареєструвати другий плагін у PostOperation, який отримає запис і оновить його"],
            ["Use a workflow instead, plug-ins can't change data", "Використати workflow, бо плагіни не можуть змінювати дані"],
          ],
          "b",
          [
              "Set `target[\"new_segment\"] = …` on the Target: the platform saves it with the same operation, no extra request and no new pipeline run",
              "Встановити `target[\"new_segment\"] = …` у Target: платформа збереже його тією ж операцією, без зайвого запиту й нового проходу конвеєром",
            ],
        ),
        question(
          "update",
          [
            "Code retrieves an account with `new ColumnSet(true)`, changes `name` and calls `service.Update(account)`. What's wrong with it?",
            "Код отримує рахунок із `new ColumnSet(true)`, змінює `name` і викликає `service.Update(account)`. Що тут не так?",
          ],
          [
            ["Nothing, that's the recommended way", "Нічого, так і рекомендують"],
            ["It reads every column and sends all of them back", "Читає всі стовпці й надсилає їх усі назад"],
            ["`Update` doesn't accept a retrieved entity", "`Update` не приймає отриману сутність"],
            ["`ColumnSet(true)` returns no columns", "`ColumnSet(true)` не повертає жодного стовпця"],
          ],
          "b",
          [
              "It reads every column and sends all of them back: plug-ins filtered on other fields fire, audit logs fake changes, and it can overwrite someone else's edits",
              "Читає всі стовпці й надсилає їх усі назад: спрацьовують плагіни, відфільтровані на інших полях, аудит записує несправжні зміни, і можна перезаписати чужі правки",
            ],
        ),
        question(
          "uow",
          [
            "Creating an order and its five lines must be all-or-nothing, from an external app. Which request fits?",
            "Створення замовлення та п'яти його рядків із зовнішнього застосунку має бути «все або нічого». Який запит підходить?",
          ],
          [
            ["`ExecuteMultipleRequest` with `ContinueOnError = true`", "`ExecuteMultipleRequest` з `ContinueOnError = true`"],
            ["Six separate `Create` calls in a `try` block", "Шість окремих викликів `Create` у блоці `try`"],
            ["`ExecuteTransactionRequest`", "`ExecuteTransactionRequest`"],
            ["`RetrieveMultipleRequest`", "`RetrieveMultipleRequest`"],
          ],
          "c",
          ["`ExecuteTransactionRequest`: one transaction, rolled back as a whole if any request fails (a Unit of Work)", "`ExecuteTransactionRequest`: одна транзакція, що відкочується повністю, якщо будь-який запит не вдався (Unit of Work)"],
        ),
        question(
          "throttle",
          [
            "A data migration gets errors saying the number of requests exceeded the limit, with a Retry-After of 30 seconds. What should the client do?",
            "Міграція даних отримує помилки про перевищення кількості запитів із Retry-After 30 секунд. Що має зробити клієнт?",
          ],
          [
            ["Retry immediately in a tight loop until it works", "Негайно повторювати в щільному циклі, доки не спрацює"],
            ["Open more parallel connections to get around the limit", "Відкрити більше паралельних з'єднань, щоб обійти ліміт"],
            ["Give up and ask an admin to remove the limits", "Здатися й попросити адміністратора зняти ліміти"],
            ["Wait the Retry-After time, then retry", "Зачекати час Retry-After і повторити"],
          ],
          "d",
          [
              "Wait the Retry-After time, then retry; use exponential backoff for other transient errors, a maximum number of attempts, and no retry for business errors",
              "Зачекати час Retry-After і повторити; для інших тимчасових помилок — експоненційна затримка, обмежена кількість спроб, а бізнес-помилки не повторювати",
            ],
        ),
        question(
          "upsert",
          [
            "An integration may send the same customer twice after a network failure. Which design keeps the data clean?",
            "Інтеграція може надіслати того самого клієнта двічі після мережевого збою. Який дизайн зберігає дані чистими?",
          ],
          [
            ["An alternate key on the external id and `UpsertRequest`", "Альтернативний ключ на зовнішньому ідентифікаторі й `UpsertRequest`"],
            ["A duplicate detection rule that shows a warning to the user", "Правило виявлення дублікатів, яке показує попередження користувачеві"],
            ["A nightly job that deletes duplicates", "Нічне завдання, яке видаляє дублікати"],
            ["Always calling `Create` and catching the error", "Завжди викликати `Create` і перехоплювати помилку"],
          ],
          "a",
          [
              "An alternate key on the external id and `UpsertRequest`: a repeated message updates the same record instead of creating a duplicate (idempotency)",
              "Альтернативний ключ на зовнішньому ідентифікаторі й `UpsertRequest`: повторне повідомлення оновлює той самий запис, а не створює дубль (ідемпотентність)",
            ],
        ),
        question(
          "config",
          [
            "Where should a plug-in get the URL of an external API that differs between DEV, TEST and PROD? Choose all that apply.",
            "Звідки плагін має брати URL зовнішнього API, що відрізняється в DEV, TEST і PROD? Оберіть усе, що підходить.",
          ],
          [
            ["A `const string` in the plug-in code", "`const string` у коді плагіна"],
            ["An environment variable whose value is set per environment", "Змінна середовища, значення якої задають для кожного середовища"],
            ["The secure or unsecure configuration of the plug-in step", "Безпечна чи небезпечна конфігурація кроку плагіна"],
            ["A record with a hard-coded GUID that the code retrieves", "Запис із зашитим у код GUID, який код отримує"],
          ],
          ["b", "c"],
        ),
      ],
    },
  ],
};
