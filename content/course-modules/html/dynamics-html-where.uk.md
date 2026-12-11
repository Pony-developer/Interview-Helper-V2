Більшість інтерфейсу Dynamics 365 збирають налаштуванням. Власноруч HTML пишуть у чотирьох місцях:

| Де | Що це |
| --- | --- |
| **HTML веб-ресурс** | ціла сторінка у фреймі на формі чи у вікні |
| **PCF-контрол** | компонент, що малює поле чи список у `<div>` |
| **Power Pages** | публічний сайт: HTML + Liquid |
| **Шаблони листів** | листи з вбудованими стилями |

## HTML веб-ресурс

Це звичайна сторінка, що зберігається в Dataverse і відкривається в `<iframe>`. Тож:

- їй потрібен повний скелет: doctype, `lang`, `title`;
- файли під'єднують **відносними** шляхами. Назва веб-ресурсу може мати скісні риски: `new_/pages/panel.html` і `new_/css/panel.css`. Тоді зі сторінки це `../css/panel.css`;
- контекст організації дає `ClientGlobalContext.js.aspx`, якщо сторінку відкрито окремо;
- запис сторінка дістає через параметр `data`: `?data=id%3D42`.

```html
<link rel="stylesheet" href="../css/panel.css">
<script src="../js/panel.js" defer></script>
```

У скрипті форми вікно фрейму дістають через `getContentWindow()`:

```js
const control = formContext.getControl("WebResource_panel");
control.getContentWindow().then((w) => w.init(Xrm, formContext));
```

Показати веб-ресурс у вікні: `Xrm.Navigation.navigateTo({ pageType: "webresource", webresourceName: "new_/pages/panel.html" }, { target: 2 })`.

## Правила

- Не змінюйте розмітку самої форми (`parent.document`): це не підтримується, і оновлення все зламає.
- Значення із записів виводьте через `textContent`: ім'я клієнта може містити `<script>`.
- Користувачі працюють із клавіатури й багатьма мовами: підписи, `lang`, RTL.

## PCF

Платформа дає контролу `<div>`, а все всередині створюєте ви. Назва поля — в `context.mode.label`: дайте її своєму `<input>` як `aria-label`.
