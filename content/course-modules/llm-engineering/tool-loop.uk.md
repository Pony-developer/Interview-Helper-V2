Напишіть цикл, на якому тримається кожен асистент з інструментами: запитати модель, виконати те, що вона просить, повернути результати, і так до відповіді.

`execute(block, tools, log)` виконує один блок `tool_use` і повертає `{"type": "tool_result", "tool_use_id": …, "content": …, "is_error": …}`:

- якщо все гаразд, вміст — це результат у JSON (`ensure_ascii=False`);
- неіснуючий інструмент: `there's no tool find_ordr; there are: find_order, weather`;
- аргументи не підходять функції: `wrong arguments: …` із текстом `TypeError`. `inspect.signature(function).bind(**args)` перевіряє це, **не** викликаючи функції, тож помилку всередині інструмента не сплутати з неправильним викликом;
- `ToolError`: його текст написано для моделі, тож передайте його;
- будь-який інший виняток: модель отримує `the tool doesn't work now, try to do without it`, а журнал — `weather: ConnectionError: …`. Подробиці лишаються в нас.

`run(model, tools, messages, max_steps, log)`:

- `model(messages)` повертає словник із `stop_reason` і `content`. Додайте відповідь до повідомлень повністю;
- `end_turn`: поверніть текст і всі повідомлення;
- `tool_use`: виконайте всі виклики по черзі й додайте **одне** повідомлення з роллю `user` та всіма результатами;
- будь-яка інша причина: `LoopError("stopped: max_tokens")`, і нічого не виконуйте;
- після `max_steps` запитів без відповіді: `LoopError("no answer after 3 steps")`;
- отриманого списку не змінюйте.

## Очікуваний результат

```text
1042 comes on Monday. I can't find 8.
['user', 'assistant', 'user', 'assistant'] | seen: [1, 3] | the question is untouched: 1
{'type': 'tool_result', 'tool_use_id': 'a', 'content': '{"status": "sent", "arrives": "Monday"}', 'is_error': False}
{'type': 'tool_result', 'tool_use_id': 'b', 'content': "there's no order 8; ask the customer to check the number", 'is_error': True}
c True there's no tool find_ordr; there are: find_order, weather
d True wrong arguments: missing a required argument: 'number'
e True the tool doesn't work now, try to do without it
the log is for us: ['weather: ConnectionError: password=qwerty, host 10.0.0.5 is down']
LoopError: stopped: max_tokens | requests: 1
LoopError: no answer after 3 steps | requests: 3
```
