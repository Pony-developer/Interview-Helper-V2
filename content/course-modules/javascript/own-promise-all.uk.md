Одне з найпопулярніших завдань. Без вбудованих `Promise.all`, `allSettled`, `race` та `any` напишіть:

- `all(items)`: виконується з результатами в порядку вхідних даних; відхиляється з першою помилкою. Елементи можуть бути звичайними значеннями; порожній масив виконується одразу;
- `allSettled(items)`: завжди виконується, з об'єктами `{ status: "fulfilled", value }` або `{ status: "rejected", reason }`.

## Очікуваний вивід

```text
[ 'slow', 'fast', 'plain' ]
[]
rejected: first
fulfilled 1
rejected bad
fulfilled 3
```
