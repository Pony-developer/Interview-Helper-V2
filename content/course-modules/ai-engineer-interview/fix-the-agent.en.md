You've been given an agent's code: "It works in the demo, but strange things happen with real clients. Find out why." Find the mistakes by reading and correct them.

The model is a function `model(messages)`, which returns a dictionary `{"text": …, "calls": […]}`; a call is `{"id": …, "name": …, "args": {…}}`. `tools` is a dictionary: a name → a function. Messages:

- `{"role": "user", "text": …}`;
- `{"role": "assistant", "text": …, "calls": […]}`;
- `{"role": "tool", "id": …, "text": …}`.

How `run(model, tools, history, question, approve, limit=5)` should behave:

- the conversation begins with `history` (a list of messages, which **mustn't be changed**), then comes the user's question;
- the model's answer with calls is added to the messages before the results; **all** the calls are performed, in order;
- an unknown tool isn't a crash but a result: `"error: there's no tool <name>, use: <the names, sorted, separated by a comma and a space>"`;
- an exception in a tool isn't a crash either: `"error: <the text of the exception>"`;
- the tools from `DANGEROUS` are performed only if `approve(name, args)` has returned `True`; otherwise the result is `"error: a person has refused"`;
- if exactly the same call (the name and the arguments) has already been made in this run, it isn't performed a second time: `"error: you've already done this, see the result above"`;
- the model is called `limit` times at most; if it still hasn't finished, the text is `"I couldn't finish, I'm passing you to a person"`.

Return a dictionary: `text`, `steps` (how many times the model was called) and `messages` (all of them, with the final answer).

## Expected output

```text
simple: "It's being cooked.", steps 2, done ['order 17']
   results: ['cooking, 250 hryvnias'] | the history is the same: True
   roles: ['user', 'assistant', 'user', 'assistant', 'tool', 'assistant'] | the model saw its own call: True
two calls: 'Done.', steps 2, done ['order 17', 'refund 60']
   results: ['cooking, 250 hryvnias', 'returned'] | the history is the same: True
no such order: "I can't find it.", steps 2, done ['order 99']
   results: ["error: '99'"] | the history is the same: True
no such tool: "I can't do that.", steps 2, done []
   results: ["error: there's no tool cancel, use: order, refund"] | the history is the same: True
wrong arguments: "It's being cooked.", steps 3, done ['order 17']
   results: ["error: order() got an unexpected keyword argument 'id'", 'cooking, 250 hryvnias'] | the history is the same: True
a large refund: 'A person will look at it.', steps 2, done []
   results: ['error: a person has refused'] | the history is the same: True
a repetition: "It's being cooked.", steps 3, done ['order 17']
   results: ['cooking, 250 hryvnias', "error: you've already done this, see the result above"] | the history is the same: True
in circles: "I couldn't finish, I'm passing you to a person", steps 5, done ['order 17']
   results: ['cooking, 250 hryvnias', "error: you've already done this, see the result above", "error: you've already done this, see the result above", "error: you've already done this, see the result above", "error: you've already done this, see the result above"] | the history is the same: True
the limit: "I couldn't finish, I'm passing you to a person", steps 1, done ['order 17']
   results: ['cooking, 250 hryvnias'] | the history is the same: True
just enough: "It's being cooked.", steps 2, done ['order 17']
   results: ['cooking, 250 hryvnias'] | the history is the same: True
```
