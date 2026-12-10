Напишіть `createStore(storage, now)` — обгортку над чимось на зразок `localStorage` (`getItem`, `setItem`, `removeItem`):

- `set(key, value, ttl)` зберігає будь-яке JSON-значення; `ttl` у мілісекундах необов'язковий;
- `get(key, fallback = null)` повертає значення або `fallback`, якщо запису немає, він прострочений чи **пошкоджений**. Прострочений запис видаляється;
- якщо `setItem` кидає помилку, `set` повертає `false`, інакше `true`.

`now()` повертає поточний час — так код легко тестувати.

## Очікуваний вивід

```text
true true
{ name: 'Ann' } 0
null false 0
fallback null
false
```
