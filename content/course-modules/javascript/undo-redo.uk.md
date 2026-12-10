Напишіть `createHistory()` з методами:

- `run({ do, undo })` виконує команду й додає її в історію;
- `undo()` і `redo()` повертають `true`, якщо було що робити, інакше `false`;
- нова команда після `undo` стирає все, що можна було повторити;
- команда, яка кидає помилку в `do`, не додається, а помилка йде далі.

## Очікуваний вивід

```text
Hello, world
true Hello
true Hello, world
Hello! false
boom
true true false ""
```
