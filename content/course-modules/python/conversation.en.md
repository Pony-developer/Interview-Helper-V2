A model remembers nothing between requests: the application sends the conversation each time, and drops the oldest messages when it gets too long.

`Message` is a **frozen** dataclass with `role` and `text`:

- `words` (a property) is the number of words;
- a role that isn't in `ROLES` raises `ValueError("unknown role: robot")`, a text without words raises `ValueError("empty message")`.

`Conversation` has `system`, `max_words` and `messages`:

- `add(role, text)` appends a message, then removes the oldest ones while the messages have more than `max_words` words in total. The newest message always stays;
- `words` (a property), `len(chat)` and `for message in chat` work;
- `to_api()` returns a list of dictionaries `{"role": ..., "content": ...}`: the system prompt first, then the messages.

## Expected output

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
