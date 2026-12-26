To test an agent you need a model whose answers you know in advance. Finish `ScriptedModel(replies)`:

- each call `model(messages)` gives the next reply; if the reply is an exception, raise it;
- `calls` keeps the messages of every call **as they were at that moment**. The agent goes on changing the same list, so store a deep copy;
- a call after the last reply raises `AssertionError("unexpected call 2")`, with the number of the call;
- it's a context manager: if the block ended without an exception and some replies were never used, raise `AssertionError("unused replies: [...]")`.

The agent under test is in the checks; read it, it's a complete little agent loop.

## Expected output

```text
It's 12 degrees.
[1, 3] {'role': 'tool', 'content': '12 degrees in Kyiv'}
too many steps
TimeoutError: no answer
AssertionError: unused replies: ['Never asked', 'Me too']
AssertionError: unexpected call 2
```
