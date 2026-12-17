Маршрутизатор для невеликого API CRM. Типи вже написано: `Params<"/accounts/:id/contacts/:contactId">` — це `{ id: string; contactId: string }`, тож обробник не може прочитати параметр, якого немає в його шаблоні, а `buildPath` не скомпілюється без усіх параметрів. Реалізуйте:

- `buildPath(pattern, params)`: замінює кожен `:name` закодованим для URL значенням (`encodeURIComponent`);
- `matchPath(pattern, url)`: декодовані параметри, коли URL збігається із шаблоном сегмент за сегментом, інакше `null`. Кількість сегментів має бути однаковою;
- `createRouter()`: `on(pattern, handler)` реєструє маршрут і повертає маршрутизатор, щоб виклики можна було з'єднувати в ланцюжок; `handle(url)` запускає перший обробник, що підходить, з його параметрами й повертає його результат, або `404 <url>`, коли нічого не підійшло.

Усередині `createRouter` ви зберігатимете обробники з різними типами параметрів в одному масиві; приведення до `(params: Record<string, string>) => string` — чесний спосіб це зробити.

## Очікуваний результат

```text
/accounts/A-1/contacts/C%207
/health
{ id: '42' }
null
{ accountId: 'A-1', contactId: 'C 7' }
account 7
contact 3 of account 7
ok
404 /leads/1
```
