SDK перетворює потік подій на готове повідомлення. Зробіть те саме самостійно: тоді жоден збій посеред відповіді не буде загадкою.

`Message.feed(event)` приймає одну подію й повертає частину тексту, яку слід показати одразу, або `""`:

- `message_start`: запам'ятайте `usage` з `event["message"]`;
- `content_block_start`: новий блок із номером `index`. Скопіюйте його;
- `content_block_delta`: `text_delta` додається до `text` (і повертається), `thinking_delta` — до `thinking`, `signature_delta` задає `signature`. `input_json_delta` несе частини **тексту** JSON: просто збирайте їх;
- `content_block_stop`: для блоку `tool_use` розберіть зібраний JSON в `input`. Якщо нічого не зібрано, це `{}`; якщо JSON зламаний — `None`;
- `message_delta`: причина зупинки та нові значення `usage` (вони замінюють старі);
- `message_stop`: тепер `finished` істинне;
- `error`: підніміть `StreamError` із типом помилки;
- усе невідоме пропускайте, і події, і дельти.

`text` — увесь текст на цю мить; його можна прочитати будь-коли. `calls()` — виклики інструментів, які можна виконувати: якщо потік не завершено, підніміть `StreamError("the stream broke off")`; якщо причина зупинки не `tool_use`, їх немає.

## Очікуваний результат

```text
[Order 1042 ][comes on][ Monday.]
True end_turn {'input_tokens': 472, 'output_tokens': 15} [{'type': 'text', 'text': 'Order 1042 comes on Monday.'}]
[Let me look.]
{'type': 'thinking', 'thinking': 'An order...', 'signature': 'abc'}
{'type': 'text', 'text': 'Let me look.'}
{'type': 'tool_use', 'id': 'a', 'name': 'find_order', 'input': {'number': 1042}}
{'type': 'tool_use', 'id': 'b', 'name': 'list_orders', 'input': {}}
text: Let me look. | calls: [('find_order', {'number': 1042}), ('list_orders', {})]

cut off: None []
[Order 10]
the connection broke: False 'Order 10'
StreamError: the stream broke off
[Or]
StreamError: overloaded_error
```
