Write a loop that knows when to stop, and even at the limit gives the user something useful.

`model(messages, tools)` returns a dictionary with the keys `stop_reason`, `content` (a list of blocks) and `tokens`: how much this request cost. `tools` is a list of the names of the tools that are allowed now.

`execute(call, tools)` returns a `tool_result` for a `tool_use` block. The content is the result as text (`str`). An error of the tool (any `Exception`) gives its text and `"is_error": True`; otherwise `"is_error"` is `False`.

`run(model, tools, task, limits)` returns a `Run(status, text, steps, tokens)`. `steps` is the number of requests to the model. In each turn:

1. **before** the request: if `limits.steps - 1` requests have already been made, or the tokens spent have reached `limits.tokens`, it's time to land: add the message `LAST` from the user and make the last request with an **empty** list of tools. Its text is the result, and the status is `unfinished`;
2. ask the model with `sorted(tools)`, count the request and the tokens, add the answer to the messages;
3. `end_turn`: the status is `done`; `tool_use`: do all the calls; any other reason: the status is the reason itself, the text is what's in the answer, and **no call is run**;
4. count the repetitions: the same name, the same arguments (in any order of the keys) **and the same result**. The second time, add ` (the same call gave the same result before; try something else)` to the content of the result. The third time, stop with the status `stuck` and the text `read {"path": "b.txt"}`: the name and the arguments as JSON with sorted keys.

The message `LAST` is added to the last message if that one is from the user: two in a row from one role aren't needed. So the block of text goes after the results of the tools.

## Expected output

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
