The chat has become too long. Replace its old part with a summary, but don't break anything.

`turns(messages)` divides the messages into turns. A new turn begins with a message of the user that is **not** a `tool_result`: results of tools also have the role `user`, but they belong to the turn in progress.

`split_summary(text)` returns the summary from the beginning of the text and the rest; without a summary, `("", text)`.

`compact(messages, limit, keep, summarize)`:

- if `size(messages)` is at most `limit`, or there are no more than `keep` turns, return a copy of the list, and don't call `summarize`;
- otherwise the last `keep` turns stay word for word, and everything older goes to `summarize(before, messages)`. `before` is the previous summary: if the chat has been compacted before, it lies at the beginning of the first message. Take it out from there, so that `messages` has only the clean text;
- put the new summary at the beginning of the first message that's left: `OPEN + summary + CLOSE + text`. This way the chat still begins with the user, and there aren't two messages in a row with the same role;
- don't change the messages you were given: make new dictionaries.

The last check runs a chat of 60 turns with tools and makes sure that every call always has its result.

## Expected output

```text
turns: [2, 4, 2, 4]
a summary apart: ('Olha, order 1042.', 'Thanks!') ('', 'Thanks!')
short enough: True | nothing to cut: True | requests: 0
['user', 'assistant', 'user', 'assistant', 'user', 'assistant']
<summary>
6 messages after []
</summary>

And what lamps do you have?
the summary was made from: ('', ["Hi, I'm Olha.", 'Hello, Olha!', 'Where is order 1042?', 'tool_use', 'tool_result', 'Order 1042 has been sent.'])
<summary>
6 messages after [6 messages after []]
</summary>

Where is order 8?
and now from: ('6 messages after []', ['And what lamps do you have?', 'Green and white ones.', 'Where is order 7?', 'tool_use', 'tool_result', 'Order 7 has been sent.'])
the first chat is untouched: And what lamps do you have?
60 turns, every history is correct: True | tokens sent: 6 times less
```
