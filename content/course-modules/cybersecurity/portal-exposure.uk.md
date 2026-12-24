Напишіть `exposure(site)`: функція читає конфігурацію сайту Power Pages і повертає масив рядків про те, що може прочитати відвідувач **без входу**.

`site` має:

- `anonymousAccess`: `false`, якщо адміністратор вимкнув анонімний доступ до Dataverse;
- `publicTables`: таблиці, публічні навмисно;
- `settings`: налаштування сайту, усі значення — рядки;
- `permissions`: дозволи таблиць `{ table, scope, privileges, roles }`.

Правила:

1. Якщо `anonymousAccess` дорівнює `false`, поверніть єдиний рядок `anonymous access to Dataverse is off: nothing to read`.
2. Таблиця доступна для читання, якщо якийсь дозвіл має область `Global`, привілей `read` і роль `Anonymous Users`. (Анонімний відвідувач не має контакту, тож області `Contact`, `Account` і `Self` нічого йому не дають.)
3. Один рядок на кожну доступну таблицю, відсортовано за назвою. Перевіряйте в такому порядку:
   - таблиця є в `publicTables`: `<table>: public on purpose`;
   - `Webapi/<table>/enabled` не дорівнює `true` (регістр літер не важливий): `<table>: readable on pages only`;
   - `Webapi/<table>/fields` порожнє або містить `*`: `<table>: readable on pages, /_api needs a list of columns`;
   - інакше: `<table>: open through /_api (<column>, <column>)`.
4. Останній рядок — `Fix <n> table permission(s)`, де `n` — кількість доступних таблиць, що не є публічними навмисно, або `OK`, якщо таких немає.

Таблиця з кількома дозволами однаково отримує один рядок. Для `lead` увімкнено Web API, але відвідувачі мають лише **create**: читати її не можна.

## Очікуваний вивід

```text
== Partner portal
account: readable on pages only
contact: open through /_api (firstname, emailaddress1)
incident: readable on pages, /_api needs a list of columns
knowledgearticle: public on purpose
Fix 3 table permission(s)
== Partner portal, switch off
anonymous access to Dataverse is off: nothing to read
== Help center
knowledgearticle: public on purpose
OK
```
