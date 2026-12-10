Напишіть `countdown(from, { onTick, onDone, interval = 10 })`:

- викликає `onTick(from)` **одразу**, далі кожні `interval` мс — `onTick` із меншим числом аж до 1;
- через `interval` мс після 1 викликає `onDone()`;
- повертає функцію `stop()`, після якої жоден колбек не викликається.

## Очікуваний вивід

```text
tick 3
started
tick 2
tick 1
liftoff
second 5
second 4
end
```
