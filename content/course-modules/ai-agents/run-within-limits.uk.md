Напишіть цикл, який знає, коли зупинитися, і навіть на ліміті дає користувачеві щось корисне.

`model(messages, tools)` повертає словник із ключами `stop_reason`, `content` (список блоків) і `tokens`: скільки коштував цей запит. `tools` — список назв інструментів, дозволених зараз.

`execute(call, tools)` повертає `tool_result` для блока `tool_use`. Вміст — результат як текст (`str`). Помилка інструмента (будь-який `Exception`) дає свій текст і `"is_error": True`; інакше `"is_error"` — `False`.

`run(model, tools, task, limits)` повертає `Run(status, text, steps, tokens)`. `steps` — кількість запитів до моделі. На кожному оберті:

1. **перед** запитом: якщо вже зроблено `limits.steps - 1` запитів або витрачені токени досягли `limits.tokens`, час сідати: додайте повідомлення `LAST` від користувача і зробіть останній запит із **порожнім** списком інструментів. Його текст — результат, а статус — `unfinished`;
2. спитайте модель із `sorted(tools)`, порахуйте запит і токени, додайте відповідь до повідомлень;
3. `end_turn`: статус `done`; `tool_use`: виконайте всі виклики; будь-яка інша причина: статус — сама ця причина, текст — те, що є у відповіді, і **жоден виклик не виконується**;
4. рахуйте повтори: та сама назва, ті самі аргументи (у будь-якому порядку ключів) **і той самий результат**. Удруге додайте до вмісту результату ` (the same call gave the same result before; try something else)`. Утретє зупиніться зі статусом `stuck` і текстом `read {"path": "b.txt"}`: назва й аргументи як JSON із відсортованими ключами.

Повідомлення `LAST` додається до останнього повідомлення, якщо воно від користувача: два поспіль від однієї ролі не потрібні. Тож блок тексту йде після результатів інструментів.

## Очікуваний результат

```text
Run(status='done', text='The hall is booked.', steps=2, tokens=2000)
tools:
  ['build_status', 'pay', 'read']
  | results:
  {'type': 'tool_result', 'tool_use_id': '1', 'content': 'The hall is booked.', 'is_error': False}
  {'type': 'tool_result', 'tool_use_id': '2', 'content': 'no file c.txt; there are: a.txt, b.txt', 'is_error': True}
Run(status='stuck', text='read {"path": "b.txt"}', steps=3, tokens=3000)
a hint: ['The band costs 9000 UAH. (the same call gave the same result before; try something else)']
the results differ: Run(status='done', text="It's ready.", steps=4, tokens=4000)
Run(status='unfinished', text="I've read a part of the files.", steps=4, tokens=4000)
the last request: [] ['tool_result', 'text'] | ['user', 'assistant', 'user']
Run(status='unfinished', text="I've read a part of the files.", steps=4, tokens=12000)
Run(status='unfinished', text="I've read a part of the files.", steps=1, tokens=1000)
Run(status='max_tokens', text="I'll pay", steps=1, tokens=1000) | paid: []
```
