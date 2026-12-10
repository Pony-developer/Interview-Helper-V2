Сторінка малює п'ятдесят карток, і кожна просить свого користувача: п'ятдесят запитів. Напишіть `createBatcher(loadMany)`, яка повертає функцію `load(id)`:

- усі виклики за один оберт event loop збираються (вживіть `queueMicrotask`), і `loadMany(ids)` викликається **один раз** з унікальними id;
- `loadMany` повертає проміс об'єкта «id → значення». Якщо id там немає, цей `load` відхиляється з `Error("No result for x")`;
- якщо `loadMany` не вдалася, невдалі всі виклики пачки.

## Очікуваний вивід

```text
request for [ 1, 2, 3 ]
[ 'Ann', 'Bob', 'Ann', 'Eva' ]
request for [ 2 ]
Bob
request for [ 1, 99 ]
[ 'Ann', 'No result for 99' ]
request for [ 1, 2 ]
[ 'database is down', 'database is down' ]
```
