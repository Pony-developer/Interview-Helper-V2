Служба підтримки веде звернення за допомогою двох enum: числового `Priority` і рядкового `Status`. `NEXT` перелічує дозволені зміни статусу. Напишіть:

- `label(ticket)`: `#4 [Critical] Plugin timeout (new)`: назву пріоритету беріть зі зворотного відображення `Priority`;
- `queue(tickets)`: мітки невирішених звернень, спершу найвищий пріоритет, далі за id;
- `move(ticket, to)`: нове звернення з новим статусом, якщо `NEXT` це дозволяє; інакше киньте `Error("#5: can't move from resolved to new")`;
- `parsePriority(text)`: пріоритет, назва якого збігається з текстом без урахування регістру (`"critical"` → `Priority.Critical`), або `undefined`. Обережно: через зворотне відображення `Priority["2"]` — це рядок `"Normal"`, а не пріоритет.

## Очікуваний результат

```text
3 High in-progress
[
  '#2 [Critical] Login fails (in-progress)',
  '#4 [Critical] Plugin timeout (new)',
  '#3 [Normal] Export is slow (new)',
  '#1 [Low] Typo on the invoice (new)'
]
#4 [Critical] Plugin timeout (in-progress) new
#5: can't move from resolved to new
[ 4, 3, undefined, undefined ]
```
