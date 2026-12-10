Напишіть `createMachine({ initial, context, states })`. Стан — це об'єкт «подія → перехід», а перехід — назва стану або `{ to, guard, action }`:

- `guard(context, event)` забороняє перехід, якщо повертає хибне значення;
- `action(context, event)` повертає **доповнення** до контексту, яке з ним зливається.

Автомат має `state`, `context`, `can(type)` (чи можливий перехід зараз?) і `send(event)`, де подія — рядок або об'єкт із `type`. `send` повертає `true`, якщо перехід відбувся. Слухач, доданий через `onChange(fn)`, викликається як `fn(to, from)`.

## Очікуваний вивід

```text
false locked
false locked
  locked -> open
true open
true false
  open -> open
  open -> locked
{ coins: 21, passed: 1 }
  locked -> broken
false broken
```
