Десять маленьких скриптів, що повертаються в кожному проєкті. Усі починаються так:

```javascript
const formContext = executionContext.getFormContext();
```

| Хочу | Рецепт |
| --- | --- |
| дізнатися, чи запис новий | `formContext.ui.getFormType() === 1` |
| задати типове значення | `getAttribute("x").setValue(8)`, лише для нового запису |
| сховати поле | `getControl("x").setVisible(false)` |
| сховати секцію | `ui.tabs.get("TAB").sections.get("SECTION").setVisible(false)` |
| сховати вкладку | `ui.tabs.get("TAB").setVisible(false)` |
| зробити поле обов'язковим | `getAttribute("x").setRequiredLevel("required")` |
| заблокувати все | `ui.controls.forEach(c => c.setDisabled(true))` |
| поскаржитися біля поля | `getControl("x").setNotification("Чому", "id")` |
| показати повідомлення згори | `ui.setFormNotification("Текст", "WARNING", "id")` |
| зупинити збереження | `executionContext.getEventArgs().preventDefault()` |

## Типи форм

`getFormType()` повертає 1 для *створення*, 2 для *оновлення*, 3 — *лише читання*, 4 — *вимкнена* (неактивний запис). Типові значення задавайте лише для типу 1, інакше затрете введене користувачами.

## Зробив — умій скасувати

Будь-який скрипт, що робить щось *якщо*, має скасовувати це *інакше*:

```javascript
formContext.getAttribute("mobilephone").setRequiredLevel(isPhone ? "required" : "none");
```

Один рядок з умовою не дає забути другу половину.

## null — це не 0

```javascript
if (!value) return;          // вийде й тоді, коли значення 0!
if (value === null) return;  // вийде, лише коли порожньо
```

## Чистимо введене

```javascript
const digits = phone.getValue().replace(/\D/g, "");
```

Потім перевірте регулярним виразом і запишіть чисте значення через `setValue`. OnChange це знову не запустить, тож циклу не буде.

## Id — це рядки

Кожне повідомлення має id. За тим самим id його замінюють і прибирають. Два скрипти з id `"1"` сваритимуться, тож обирайте промовистий, наприклад `"credit-hold"`.

## На співбесіді

- Чотири типи форм.
- Як заблокувати всю форму? Чому *Save* усе одно працює для змінених полів?
- Навіщо повідомленню id?
