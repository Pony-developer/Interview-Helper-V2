Now the other side: a host that connects several servers, gives their tools to the model under different names and notices when a server has changed what the user has allowed.

A server here is a function `send(message)`, which takes a request as a dictionary and returns an answer. `Hub.request(server, method, **params)` makes a request: a new `id` each time (1, 2, 3…), `jsonrpc`, `method` and `params` with the added `_meta`. It returns `result`, and for an answer with `error` raises `ProtocolError` with the text `-32602 Unknown tool: x`.

`connect(name, send)`:

1. asks `server/discover`. If `VERSION` isn't among `supportedVersions`, raise `ProtocolError("halls speaks only 2025-06-18")` (join several with a comma);
2. collects all the pages of `tools/list`: while there's a `nextCursor`, ask again with `cursor`;
3. remembers each tool as `halls__book`: the name of the server, two underscores, the name of the tool.

`tools()` returns the descriptions for the model, sorted by name: `{"name": "halls__book", "description": …, "input_schema": …}`. Only **allowed** ones get there. A tool is allowed if its `fingerprint` coincides with the one saved in `self.allowed` under its full name.

`waiting()` returns what needs a decision of the user: a sorted list of pairs `(full name, "new")` or `(full name, "changed")`, if another version was allowed earlier. `allow(full_name)` saves the present fingerprint.

`call(full_name, arguments)` returns a pair `(text, is_error)` for the model:

- the tool is unknown or isn't allowed: `("there's no tool x", True)`, and the server isn't contacted;
- otherwise `tools/call` with the name **without** the prefix. The text is the texts of the blocks joined by `\n`;
- `ProtocolError`: its text and `True`;
- `resultType` is `input_required`: for each question in `inputRequests` call `self.ask(server, message)`. A dictionary is the answer: `{"action": "accept", "content": …}`; `None` is a refusal: `{"action": "decline"}`. Repeat the same call with `inputResponses`, and with `requestState` if it came. After `ROUNDS` rounds of questions return `("the server asks too many questions", True)`.

## Expected output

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
