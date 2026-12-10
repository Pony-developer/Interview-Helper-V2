Скрипти форм у Dynamics 365 — це JavaScript **веб-ресурси**. Кожна бібліотека, яку ви додаєте на форму, завантажується в **ту саму глобальну область видимості** разом із бібліотеками інших команд, керованих рішень і ISV. Обробник, який ви вписуєте в конструкторі форми (`onLoad`, `Contoso.Account.Form.onLoad`), — це просто ім'я, яке платформа шукає в цій глобальній області. Тож перший специфічний для Dynamics патерн про те, як не наступати одне одному на ноги: **простори імен** (namespacing).

## Проблема: усе глобальне

```js
// contoso_/js/account.js
function onLoad(executionContext) { /* показати поля кредиту */ }

// fabrikam_/js/account.js, з рішення, яке хтось установив
function onLoad(executionContext) { /* встановити країну за замовчуванням */ }
```

Обидва файли оголошують глобальну `onLoad`. Бібліотека, що завантажилася **останньою, тихо перемагає**, і обидва обробники на формі тепер виконують ту саму функцію. Ні помилки, ні попередження: просто у вівторок після оновлення ISV поле перестає поводитися як слід. Глобальні допоміжні функції (`formatPhone`, `isEmpty`, `API_URL`) конфліктують так само.

## Патерн просторів імен

Підвішуйте все до **одного глобального об'єкта, названого за префіксом вашого видавця**, а далі вкладайте за таблицею й за областю:

```js
var Contoso = window.Contoso || {};
Contoso.Account = Contoso.Account || {};

Contoso.Account.Form = {
    onLoad: function (executionContext) { /* … */ },
    onCustomerTypeChange: function (executionContext) { /* … */ },
};
```

- `window.Contoso || {}` повторно використовує простір імен, якщо інша бібліотека Contoso вже його створила, а не замінює його (і не стирає функції тієї бібліотеки).
- Обробник форми реєструють як **`Contoso.Account.Form.onLoad`** з увімкненим «Pass execution context as first parameter».
- На видавця додається лише **одне** глобальне ім'я (`Contoso`), а префікс видавця робить конфлікт малоймовірним.

Поширена структура:

| Простір імен | Файл (веб-ресурс) | Що всередині |
|---|---|---|
| `Contoso.Common` | `contoso_/js/common.js` | спільні допоміжні засоби: обгортка Web API, сповіщення, константи |
| `Contoso.Account.Form` | `contoso_/js/account.form.js` | події форми account |
| `Contoso.Account.Ribbon` | `contoso_/js/account.ribbon.js` | дії панелі команд і правила ввімкнення |
| `Contoso.Contact.Form` | `contoso_/js/contact.form.js` | події форми contact |

Називайте файли за простором імен: коли обробник падає в консолі, ви знаєте, який файл відкрити.

## Патерн модуля: приватне всередині, маленький API назовні

Сам об'єкт простору імен робить кожну допоміжну функцію публічною і такою, що її можна перезаписати. Обгорніть бібліотеку у **функцію, яку викликають одразу** (IIFE), і поверніть лише те, що потрібно формі. Це **revealing module pattern** (патерн «модуль, що розкриває»):

```js
var Contoso = window.Contoso || {};
Contoso.Account = Contoso.Account || {};

Contoso.Account.Form = (function () {
    "use strict";

    // приватне: ніхто ззовні не бачить і не перезапише
    var Fields = Object.freeze({ CustomerType: "customertypecode", CreditLimit: "creditlimit" });
    var CustomerType = Object.freeze({ Standard: 1, Gold: 3 });

    function toggleCreditFields(formContext) {
        var type = formContext.getAttribute(Fields.CustomerType).getValue();
        var control = formContext.getControl(Fields.CreditLimit);
        if (control) control.setVisible(type === CustomerType.Gold);
    }

    // публічне: обробники, зареєстровані на формі
    function onLoad(executionContext) {
        var formContext = executionContext.getFormContext();
        formContext.getAttribute(Fields.CustomerType).addOnChange(onCustomerTypeChange);
        toggleCreditFields(formContext);
    }

    function onCustomerTypeChange(executionContext) {
        toggleCreditFields(executionContext.getFormContext());
    }

    return { onLoad: onLoad };
})();
```

Що це дає:

- **Інкапсуляцію**: `toggleCreditFields` і константи захоплено замиканням, вони не глобальні. Інший скрипт не зламає їх випадково.
- **Чіткий публічний API**: інструкція `return` перелічує все, на що може посилатися конструктор форми. Усе, що не повернено, можна вільно змінювати.
- **Константи замість магічних значень**: логічні імена й значення наборів параметрів живуть в одному замороженому об'єкті, а не у двадцяти рядкових літералах.
- `"use strict"` усередині функції діє лише на ваш код.

## Спільний код між бібліотеками

Покладіть спільні допоміжні засоби в `Contoso.Common` і додайте цю бібліотеку на форму **перед** бібліотеками, які її використовують, або оголосіть її **залежністю** веб-ресурсу, щоб платформа завантажувала її сама. Тоді код викликає `Contoso.Common.Api.retrieve(…)`, а не голу глобальну функцію.

## TypeScript і бандлери

Більшість команд сьогодні пишуть скрипти форм на **TypeScript** з типами `@types/xrm`. `namespace` у TypeScript компілюється саме в ту IIFE, що вище:

```ts
namespace Contoso.Account.Form {
    const CreditLimit = "creditlimit";              // без export: приватне
    export function onLoad(executionContext: Xrm.Events.EventContext): void {
        const formContext = executionContext.getFormContext();
        // …
    }
}
```

З бандлером (webpack, esbuild, Vite) ви пишете ES-модулі, а бандлер виставляє одне глобальне ім'я, наприклад `output.library: ["Contoso", "Account", "Form"]` у webpack. Ідея та сама: одне глобальне ім'я на видавця, усе інше приватне.

## Запам'ятайте

Назвіть проблему на співбесіді: «усі бібліотеки форми ділять одну глобальну область, тому ми кладемо все в простір імен із префіксом видавця, як-от `Contoso.Account.Form`, ховаємо допоміжні функції патерном модуля й реєструємо обробники за повним ім'ям». Одне це речення показує, що ви випускали справжній клієнтський код на платформі.
