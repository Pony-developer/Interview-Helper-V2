Напишіть маленький MCP-сервер із голого JSON, за версією протоколу `2026-07-28`. Транспорт — stdio, тож одне повідомлення — один рядок.

`Server.handle(line)` бере рядок і повертає рядок відповіді або `None`. Ідіть у такому порядку:

1. рядок не є JSON: помилка `-32700`, `Parse error`, без `id`;
2. це не запит: не об'єкт, `jsonrpc` не дорівнює `"2.0"` або `method` — не рядок. Також якщо `id` є, але це не рядок і не ціле число (`null` не дозволено). Помилка `-32600`, `Invalid Request`. `id` додавайте, лише якщо він правильного типу;
3. `id` немає: це сповіщення, поверніть `None`, хоч би що там було;
4. у `params._meta` бракує `VERSION` або `CAPABILITIES`: `-32602`, `Missing _meta field: <назва>` (перше, якого бракує);
5. версії немає в `SUPPORTED`: `-32022`, `Unsupported protocol version`, а `data` — це `{"supported": SUPPORTED, "requested": …}`;
6. метод невідомий: `-32601`, `Method not found: …`;
7. будь-який непередбачений виняток: `-32603`, `Internal error`, без подробиць. Подробиці додайте в `self.log` як `RuntimeError: …`.

Кожен результат має `"resultType": "complete"`. Методи:

- `server/discover`: `supportedVersions`, `capabilities`, що дорівнює `{"tools": {}}`, `ttlMs` 3600000, `cacheScope` `"public"` і `_meta` з `{SERVER_INFO: {"name": …, "version": …}}`;
- `tools/list`: `tools` із полями `name`, `description` та `inputSchema`, відсортовані за назвою, `ttlMs` і `cacheScope` як вище;
- `tools/call`: `content` з одного блока тексту та `isError`. Невідомий інструмент — помилка **протоколу**: `-32602`, `Unknown tool: …`. Неправильні аргументи й `ToolError` — помилки **роботи**: `isError` — `True`, а текст призначено моделі.

`wrong(arguments, schema)` повертає текст про першу проблему або `None`: `missing argument date` (у порядку `required`), потім для кожного аргументу по черзі `unknown argument x; there are: date, hall` (відсортовані), `guests must be integer, but got string`. Назви типів є в `TYPES`; `True` — не ціле число.

Відповіді записуйте через `json.dumps(…, ensure_ascii=False)`.

## Очікуваний результат

```text
d-1
   ('_meta', {'io.modelcontextprotocol/serverInfo': {'name': 'halls', 'version': '1.0.0'}})
   ('cacheScope', 'public')
   ('capabilities', {'tools': {}})
   ('resultType', 'complete')
   ('supportedVersions', ['2026-07-28'])
   ('ttlMs', 3600000)
tools: ['about', 'book', 'broken'] ['description', 'inputSchema', 'name']
--- the work
1 | {'resultType': 'complete', 'content': [{'type': 'text', 'text': 'Attic is booked for 30, дякуємо'}], 'isError': False}
1 | {'resultType': 'complete', 'content': [{'type': 'text', 'text': 'Green hall is taken on 2027-05-07; try another date'}], 'isError': True}
1 | {'resultType': 'complete', 'content': [{'type': 'text', 'text': 'missing argument date'}], 'isError': True}
1 | {'resultType': 'complete', 'content': [{'type': 'text', 'text': 'guests must be integer, but got string'}], 'isError': True}
1 | {'resultType': 'complete', 'content': [{'type': 'text', 'text': 'guests must be integer, but got boolean'}], 'isError': True}
1 | {'resultType': 'complete', 'content': [{'type': 'text', 'text': 'unknown argument colour; there are: date, guests, hall'}], 'isError': True}
Cyrillic as it is: True
--- the protocol
no id | {'code': -32700, 'message': 'Parse error'}
no id | {'code': -32600, 'message': 'Invalid Request'}
5 | {'code': -32600, 'message': 'Invalid Request'}
no id | {'code': -32600, 'message': 'Invalid Request'}
a notification: None
6 | {'code': -32602, 'message': 'Missing _meta field: io.modelcontextprotocol/protocolVersion'}
1 | {'code': -32602, 'message': 'Missing _meta field: io.modelcontextprotocol/clientCapabilities'}
1 | {'code': -32022, 'message': 'Unsupported protocol version', 'data': {'supported': ['2026-07-28'], 'requested': '2024-11-05'}}
1 | {'code': -32601, 'message': 'Method not found: initialize'}
1 | {'code': -32602, 'message': 'Unknown tool: fly'}
1 | {'code': -32603, 'message': 'Internal error'}
the log: ['RuntimeError: no connection to 10.0.0.5']
```
