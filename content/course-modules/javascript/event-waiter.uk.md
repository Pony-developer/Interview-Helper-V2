З'єднайте події з `await`. Емітер має `on(name, fn)` і `off(name, fn)`. Напишіть:

- `once(emitter, name, { timeout, filter } = {})`: проміс першого значення події, що пройшло `filter`. Через `timeout` мс відхиляється з `Error("timeout")`. У будь-якому разі обробник треба зняти;
- `stream(emitter, name)`: асинхронний генератор усіх значень. Якщо цикл зайнятий, значення не губляться, а чекають у черзі. Вихід із циклу знімає обробник.

## Очікуваний вивід

```text
30 0
timeout 0
got one
got two
got stop
listeners left: 0
```
