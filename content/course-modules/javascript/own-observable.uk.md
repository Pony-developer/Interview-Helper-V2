Напишіть клас `Observable(start)`. `start(observer)` отримує об'єкт із методами `next(value)` і `complete()` та може повернути функцію зупинки.

- `subscribe({ next, complete })` або `subscribe(fn)` повертає функцію відписки. Після відписки чи `complete` більше нічого не надходить, а функцію зупинки викликано **один раз**;
- оператори `map(fn)`, `filter(fn)`, `take(n)` (завершується після `n` значень і зупиняє джерело) та `scan(fn, initial)` (віддає акумулятор після кожного значення);
- статичний `Observable.of(...values)`.

## Очікуваний вивід

```text
value 20
value 40
complete
sum 1
sum 3
sum 6
clock stopped
clock stopped
true true
```
