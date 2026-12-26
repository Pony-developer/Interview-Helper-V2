The server on which the agent works may switch off at any moment. Write a run that continues from the journal without doing twice what has already been done.

`journal` is a list of events that survives a crash. There are three kinds:

- `{"type": "model", "content": [...], "stop_reason": …}`: an answer of the model;
- `{"type": "started", "id": "t1"}`: we're about to run a call;
- `{"type": "result", "id": "t1", "content": …, "is_error": …}`: the call has finished.

An event is added to the journal **right after** it has happened, and `started` right **before** the call.

`rebuild(task, journal)` returns the messages for the model: the task from the user, then for each `model` event its content from the assistant and, if there are results for its calls, **one** message of the user with `tool_result` blocks in the order of the calls (not in the order in which they finished).

`pending(journal)` returns the `tool_use` blocks of the **last** answer of the model which have no result yet, in order.

`resume(task, model, tools, journal)` leads the run to the end, whether the journal is empty or not:

1. there are pending calls: carry them out one by one. If a call has a `started` event but no result, we don't know whether it was done:
   - the tool is in `SAFE_TO_REPEAT`: simply call it again (don't write `started` a second time);
   - otherwise **don't call it**, and write a result with `"is_error": True` and the text `UNKNOWN`;
2. otherwise, if the last answer has the reason `end_turn`, return its text;
3. otherwise ask the model with the rebuilt messages and write its answer down.

Tools are called as `tools[name](**input)`. An error (`ToolError`) becomes a result with `"is_error": True`. Let all the other exceptions through: in the checks `Crash` plays the role of a power cut.

## Expected output

```text
no crash: The last result: paid 4000
   attempts: 1 | requests to the model: 3 | done: ['read bill.txt', 'read old.txt', 'pay 4000']
   ['model', 'started t1', 'result t1', 'started t2', 'result t2', 'model', 'started t3', 'result t3', 'model']
   user Pay the bill
   assistant [('tool_use', None), ('tool_use', None)]
   user [('tool_result', 'the hall, 4000 UAH'), ('tool_result', 'no file old.txt')]
a crash while reading: The last result: paid 4000
   attempts: 2 | requests to the model: 3 | done: ['read bill.txt', 'read old.txt', 'read old.txt', 'pay 4000']
a crash after the payment: The last result: The work was interrupted, and it isn't known whether this call was carried out. Check before repeating it.
   attempts: 2 | requests to the model: 3 | done: ['read bill.txt', 'read old.txt', 'pay 4000']
a crash before the payment: The last result: The work was interrupted, and it isn't known whether this call was carried out. Check before repeating it.
   attempts: 2 | requests to the model: 3 | done: ['read bill.txt', 'read old.txt']
pending: ['a', 'b'] | nothing yet: []
in the order of the calls: ['a', 'b', 'c']
already finished: The last result: paid 4000 | requests: 0
```
