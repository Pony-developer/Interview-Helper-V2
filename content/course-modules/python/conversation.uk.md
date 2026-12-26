Модель нічого не пам'ятає між запитами: застосунок щоразу надсилає розмову цілком, а коли вона стає задовгою, відкидає найстаріші повідомлення.

`Message` — **незмінний** (frozen) dataclass із `role` і `text`:

- `words` (властивість) — кількість слів;
- роль, якої немає в `ROLES`, кидає `ValueError("unknown role: robot")`, а текст без слів — `ValueError("empty message")`.

`Conversation` має `system`, `max_words` і `messages`:

- `add(role, text)` додає повідомлення, а потім прибирає найстаріші, доки в повідомленнях загалом більш як `max_words` слів. Найновіше повідомлення лишається завжди;
- працюють `words` (властивість), `len(chat)` і `for message in chat`;
- `to_api()` повертає список словників `{"role": ..., "content": ...}`: спершу системний промпт, далі повідомлення.

## Очікуваний результат

```text
2 9
Message(role='assistant', text='A small piece of text.')
2 12 ['assistant', 'user']
{'role': 'system', 'content': 'Answer briefly.'}
{'role': 'assistant', 'content': 'A small piece of text.'}
0 False
ValueError: unknown role: robot
ValueError: empty message
FrozenInstanceError
```
