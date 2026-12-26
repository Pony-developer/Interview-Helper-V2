Модель почала відповідати й замовкла. Користувач не має вічно дивитися на пів речення. Напишіть асинхронний генератор `relay(stream, *, timeout, fallback)`:

- передавайте кожен шматок `stream`, щойно він надійшов;
- якщо **наступний** шматок не з'явився за `timeout` секунд, віддайте `fallback` і зупиніться. Час рахується для кожного шматка заново, тож довга відповідь, яка й далі надходить, — це нормально;
- закривайте потік у будь-якому разі через `await stream.aclose()`: після кінця, після тайм-ауту й коли читач іде раніше.

`await anext(stream)` чекає на один шматок, а наприкінці кидає `StopAsyncIteration`.

## Очікуваний результат

```text
  (connection closed)
['Tokens', ' are', ' pieces']
  (connection closed)
['Tokens', ' are', '[the model is silent]']
  (connection closed)
['[the model is silent]']
  (connection closed)
[]
  (connection closed)
['Tokens']
```
