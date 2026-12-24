Напишіть `race(items)` і `any(items)` через `new Promise`, не вживаючи `Promise.race` та `Promise.any`.

- `items` — будь-який ітерований об'єкт, а не лише масив; серед елементів можуть бути звичайні значення;
- `race` повторює долю першого, хто завершився, успіх це чи помилка;
- `any` дає перше **успішне** значення. Якщо всі відхилено або елементів немає, відхиляється з `new AggregateError(errors, "All promises were rejected")`, де причини йдуть у порядку **входу**.

## Очікуваний вивід

```text
ok: fast
Error: quick failure 
ok: plain value
ok: mirror 2
AggregateError: All promises were rejected [ 'first', 'second' ]
AggregateError: All promises were rejected []
```
