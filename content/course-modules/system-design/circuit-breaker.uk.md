Захистіть сервіс оформлення замовлень від платіжного постачальника, що відмовляє, за допомогою **автоматичного вимикача**. `createBreaker({ failureThreshold, resetTimeout })` повертає `state(now)` і `call(now, fn)`. Час передається в секундах; `fn()` повертає `true` (успіх) або `false` (відмова).

Стани й правила:

- **closed**: викличте `fn`. При успіху скиньте лічильник відмов і поверніть `success`. При відмові збільште його; якщо він досяг `failureThreshold` (відмов поспіль), перейдіть у **open**, запам'ятайте час і поверніть `failure, circuit opened`; інакше поверніть `failure`.
- **open**: не викликайте `fn`; поверніть `rejected`. Щойно `now − openedAt >= resetTimeout`, вимикач стає **half-open**.
- **half-open**: дозвольте один пробний виклик. Успіх → **closed** (лічильник скинуто), поверніть `trial success, circuit closed`. Відмова → знову **open** від `now`, поверніть `trial failure, circuit reopened`.

`state(now)` повертає назву поточного стану, застосовуючи перехід open → half-open, якщо тайм-аут минув.

## Очікуваний вивід

```text
t=0 closed: success
t=1 closed: failure
t=2 closed: failure
t=3 closed: failure, circuit opened
t=4 open: rejected
t=6 open: rejected
t=8.5 half-open: trial failure, circuit reopened
t=9 open: rejected
t=14 half-open: trial success, circuit closed
t=15 closed: failure
t=16 closed: success
t=17 closed: failure
t=18 closed: failure
t=19 closed: failure, circuit opened
t=20 open: rejected
```
