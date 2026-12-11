Скрипт форми — це JavaScript, що виконується на формі. В емуляторі ви пишете його в редакторі, натискаєте **Завантажити скрипт у форму**, і форма відкривається з вашим кодом.

## Скрипт та його обробники

```javascript
var Contoso = window.Contoso || {};
Contoso.Account = {
  onLoad: function (executionContext) {
    const formContext = executionContext.getFormContext();
    const name = formContext.getAttribute("name").getValue();
    formContext.ui.setFormNotification("Hello, " + name, "INFO", "hello");
  }
};
```

Сама функція нічого не робить. Її треба приєднати до **події**. У справжньому середовищі це роблять у дизайнері форм (має стояти прапорець *Pass execution context as first parameter*). В емуляторі:

```
handler add account onload Contoso.Account.onLoad
handler add account onchange customertypecode Contoso.Account.toggleBilling
handler add account onsave Contoso.Account.onSave
```

У практиках обробники вже приєднано: дивіться *Як підготовлено середовище*.

Об'єкт `Contoso` — це **простір імен**. Усі скрипти форми ділять одну сторінку, тож дві глобальні функції `onLoad` перезаписали б одна одну.

## Атрибут чи контрол?

| Що змінити | Чим | Приклади |
| --- | --- | --- |
| **дані** | `getAttribute("x")` | `getValue`, `setValue`, `setRequiredLevel`, `addOnChange` |
| **вигляд** | `getControl("x")` | `setVisible`, `setDisabled`, `setNotification`, `addOption` |
| вкладку чи секцію | `formContext.ui.tabs.get("TAB")` | `setVisible`, `sections.get("SECTION")` |
| форму | `formContext.ui` | `setFormNotification`, `getFormType` |

## Який вигляд мають значення

| Стовпець | `getValue()` повертає |
| --- | --- |
| текст, число, так/ні | значення або `null` |
| вибір | **число**, наприклад 3 (`getText()` дає підпис) |
| дата | `Date` |
| lookup | `null` або масив: `[{ id, name, entityType }]` |

Масив lookup — класичний камінь спотикання: потрібно `value[0].name`, і лише після перевірки на `null`.

## Три події

- **OnLoad** — коли форма відкривається.
- **OnChange** — коли стовпець змінює *користувач*. Не спрацьовує, коли скрипт викликає `setValue`, і не спрацьовує при відкритті форми.
- **OnSave** — перед надсиланням даних, і може його зупинити: `executionContext.getEventArgs().preventDefault()`.

Тому правилу *показувати Billing лише для клієнтів* та сама функція потрібна двічі: при відкритті, для початкового вигляду, та при зміні.

## Коли ламається

Помилка в обробнику відкриває діалог **Script Error**, а форма працює далі без нього. Повний текст — у **Скрипти та плагіни → Консоль браузера**, разом із вашими `console.log`.

## На співбесіді

- Поясніть `executionContext` і `formContext` та чому `Xrm.Page` застарів.
- Атрибут проти контролу, по два приклади.
- Чому одну функцію реєструють і на OnLoad, і на OnChange?
