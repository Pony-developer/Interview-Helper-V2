Напишіть клас `TodoApp(storage)` — логіку застосунку без екрана. У `storage` є `load()` (рядок або `null`) і `save(string)`.

- `add(text)` (обрізаний; порожній текст кидає `Error("empty")`), `toggle(id)`, `remove(id)` (невідомий id кидає `Error("not found")`). Кожен зберігає список як JSON. Id — числа від 1, id видаленої справи повторно не вживається;
- `undo()` повертає `false`, якщо скасовувати нічого;
- `view(filter)`, де фільтр — `"all"`, `"active"` або `"done"`: масив рядків на кшталт `"[x] 1 Text"`;
- конструктор відновлює список; пошкоджені дані дають порожній список;
- `subscribe(fn)` викликає `fn(app)` після кожної зміни й повертає функцію відписки.

## Очікуваний вивід

```text
[ '[x] 1 Learn JS', '[ ] 2 Build a project' ]
[ '[ ] 2 Build a project' ] [ '[x] 1 Learn JS' ] 2
[ '[x] 1 Learn JS' ] true 2
[ '[ ] 3 Rest' ] 1
empty
not found
[ '[x] 1 Learn JS', '[ ] 3 Rest' ]
[] false
```
