Напишіть дві функції:

- `withTimeout(promise, ms)` відхиляється з `Error("timeout")`, якщо проміс не завершився за `ms`. Не лишайте по собі запущеного таймера;
- `retry(fn, { times, timeout, delay })` викликає `fn(attempt)` до `times` разів, даючи кожній спробі `timeout` мс, з паузою `delay` мс між спробами. Якщо всі невдалі, кидає **останню** помилку.

## Очікуваний вивід

```text
attempt 1
attempt 2
attempt 3
success
failed 3
in time
```
