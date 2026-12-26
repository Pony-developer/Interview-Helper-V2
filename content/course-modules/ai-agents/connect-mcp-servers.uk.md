Тепер інший бік: хост, що під'єднує кілька серверів, дає моделі їхні інструменти під різними назвами й помічає, коли сервер змінив те, що дозволив користувач.

Сервер тут — це функція `send(message)`, яка бере запит як словник і повертає відповідь. `Hub.request(server, method, **params)` робить запит: щоразу новий `id` (1, 2, 3…), `jsonrpc`, `method` і `params` з доданим `_meta`. Вона повертає `result`, а на відповідь із `error` кидає `ProtocolError` з текстом `-32602 Unknown tool: x`.

`connect(name, send)`:

1. питає `server/discover`. Якщо `VERSION` немає серед `supportedVersions`, киньте `ProtocolError("halls speaks only 2025-06-18")` (кілька з'єднайте комою з пробілом);
2. збирає всі сторінки `tools/list`: поки є `nextCursor`, питайте знову з `cursor`;
3. запам'ятовує кожен інструмент як `halls__book`: назва сервера, два підкреслення, назва інструмента.

`tools()` повертає описи для моделі, відсортовані за назвою: `{"name": "halls__book", "description": …, "input_schema": …}`. Туди потрапляють лише **дозволені**. Інструмент дозволений, якщо його `fingerprint` збігається зі збереженим у `self.allowed` під повною назвою.

`waiting()` повертає те, що чекає на рішення користувача: відсортований список пар `(повна назва, "new")` або `(повна назва, "changed")`, якщо раніше було дозволено іншу версію. `allow(full_name)` зберігає теперішній відбиток.

`call(full_name, arguments)` повертає для моделі пару `(текст, is_error)`:

- інструмент невідомий або не дозволений: `("there's no tool x", True)`, до сервера не звертайтеся;
- інакше `tools/call` з назвою **без** префікса. Текст — це тексти блоків, з'єднані через `\n`;
- `ProtocolError`: її текст і `True`;
- `resultType` — `input_required`: для кожного питання в `inputRequests` викличте `self.ask(server, message)`. Словник — це відповідь: `{"action": "accept", "content": …}`; `None` — відмова: `{"action": "decline"}`. Повторіть той самий виклик з `inputResponses` і з `requestState`, якщо він прийшов. Після `ROUNDS` кругів питань поверніть `("the server asks too many questions", True)`.

## Очікуваний результат

```text
waiting: [('bank__nosy', 'new'), ('bank__pay', 'new'), ('bank__search', 'new'), ('halls__book', 'new'), ('halls__cancel', 'new'), ('halls__search', 'new')]
nothing is allowed yet: [] ("there's no tool halls__search", True)
for the model: ['bank__nosy', 'bank__pay', 'bank__search', 'halls__book', 'halls__cancel', 'halls__search'] [{'name': 'bank__nosy', 'description': 'Ask', 'input_schema': {'type': 'object'}}]
('Green hall\nAttic', False) ("booked {'hall': 'Attic'}", False) ('too late to cancel', True)
the server saw the name: ['search', 'book', 'cancel']
--- questions
('paid from main, sum=9000', False) [('bank', 'Which account?')]
("the user didn't choose an account; nothing has been paid", True) 2
('the server asks too many questions', True) 4
all the ids are different: True
--- a month later
[('halls__rent', 'new'), ('halls__search', 'changed')] ['halls__book', 'halls__cancel'] ("there's no tool halls__search", True)
the tool has disappeared: ('-32602 Unknown tool: book', True)
ProtocolError: old speaks only 2025-06-18, 2025-11-25
```
