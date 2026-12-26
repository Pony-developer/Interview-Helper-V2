Write a small MCP server from bare JSON, by the version `2026-07-28` of the protocol. The transport is stdio, so one message is one line.

`Server.handle(line)` takes a line and returns a line of an answer or `None`. Go in this order:

1. the line isn't JSON: the error `-32700`, `Parse error`, without `id`;
2. it isn't a request: not an object, `jsonrpc` isn't `"2.0"`, or `method` isn't a string. Also if there's an `id`, but it's neither a string nor an integer (`null` isn't allowed). The error `-32600`, `Invalid Request`. Add the `id` only if it's of the right type;
3. there's no `id`: this is a notification, return `None` whatever is in it;
4. `params._meta` lacks `VERSION` or `CAPABILITIES`: `-32602`, `Missing _meta field: <name>` (the first one missing);
5. the version isn't in `SUPPORTED`: `-32022`, `Unsupported protocol version`, and `data` is `{"supported": SUPPORTED, "requested": …}`;
6. the method is unknown: `-32601`, `Method not found: …`;
7. any unforeseen exception: `-32603`, `Internal error`, without details. Add the details to `self.log` as `RuntimeError: …`.

Each result has `"resultType": "complete"`. The methods:

- `server/discover`: `supportedVersions`, `capabilities` equal to `{"tools": {}}`, `ttlMs` 3600000, `cacheScope` `"public"`, and `_meta` with `{SERVER_INFO: {"name": …, "version": …}}`;
- `tools/list`: `tools` with the fields `name`, `description` and `inputSchema`, sorted by name, `ttlMs` and `cacheScope` as above;
- `tools/call`: `content` of one block of text and `isError`. An unknown tool is an error of the **protocol**: `-32602`, `Unknown tool: …`. Wrong arguments and a `ToolError` are errors of the **work**: `isError` is `True`, and the text is for the model.

`wrong(arguments, schema)` returns a text about the first problem or `None`: `missing argument date` (in the order of `required`), then for each argument in order `unknown argument x; there are: date, hall` (sorted), `guests must be integer, but got string`. The names of the types are in `TYPES`; `True` isn't an integer.

Write answers with `json.dumps(…, ensure_ascii=False)`.

## Expected output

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
