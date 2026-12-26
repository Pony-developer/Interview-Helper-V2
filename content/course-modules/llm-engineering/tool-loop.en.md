Write the loop that lies at the heart of every assistant with tools: ask the model, run what it asks for, return the results, and so on until the answer.

`execute(block, tools, log)` runs one `tool_use` block and returns `{"type": "tool_result", "tool_use_id": …, "content": …, "is_error": …}`:

- if all is well, the content is the result as JSON (`ensure_ascii=False`);
- a tool that doesn't exist: `there's no tool find_ordr; there are: find_order, weather`;
- the arguments don't fit the function: `wrong arguments: …` with the text of the `TypeError`. `inspect.signature(function).bind(**args)` checks this **without** calling the function, so an error inside the tool won't be confused with a wrong call;
- a `ToolError`: its text is written for the model, so pass it on;
- any other exception: the model gets `the tool doesn't work now, try to do without it`, and the log gets `weather: ConnectionError: …`. The details stay with us.

`run(model, tools, messages, max_steps, log)`:

- `model(messages)` returns a dictionary with `stop_reason` and `content`. Add the response to the messages, whole;
- `end_turn`: return the text and all the messages;
- `tool_use`: run all the calls in order and add **one** message with the role `user` and all the results;
- any other reason: `LoopError("stopped: max_tokens")`, and don't run anything;
- after `max_steps` requests without an answer: `LoopError("no answer after 3 steps")`;
- don't change the list you were given.

## Expected output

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
