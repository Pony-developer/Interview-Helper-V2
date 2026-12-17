Налаштування таблиці в CRM — вкладений об'єкт. Типи `Paths<T>` (кожен шлях через крапку, як-от `"grid.columns.email"`) і `PathValue<T, P>` (тип за цим шляхом) уже написані, тож `getPath(settings, "grid.pageSiz")` і `setPath(settings, "grid.pageSize", "50")` не компілюються. Реалізуйте:

- `getPath(obj, path)`: значення за шляхом через крапку;
- `setPath(obj, path, value)`: **новий** об'єкт із цим значенням. Не змінюйте `obj`; копіюйте лише об'єкти вздовж шляху, а решту використовуйте спільно (тож `next.theme === settings.theme`);
- `leafPaths(obj)`: шляхи до всіх листків (значень, що не є звичайними об'єктами) у порядку властивостей;
- `prepend(head, items)`: новий кортеж з `head` попереду, типізований як `[H, ...T]`;
- `tail(items)`: кортеж без першого елемента.

Усередині функцій знадобиться одне-два приведення типу: узагальнені типи описують результат, але `path.split(".")` дає лише `string[]`.

## Очікуваний результат

```text
light
{ name: true, email: true }
50 25
true false
{ name: true, email: false }
[
  'theme.mode',
  'theme.accent',
  'grid.pageSize',
  'grid.columns.name',
  'grid.columns.email',
  'locale'
]
[ 'A-1', 25, true ] [ 25, true ]
```
