Free the history of an agent from old results of tools, but in such a way that it doesn't break the conversation or cost more than it saves.

`mark(call)` returns the mark for a cleared result: `[cleared: read {"path": "plan.md"}; call it again if you need it]`. The arguments are JSON with sorted keys and `ensure_ascii=False`.

`clear(messages, keep, at_least)` returns a pair: the new messages and how many characters were freed.

- Results are counted through the whole history, in order. The last `keep` ones aren't touched.
- The results of the tools from `KEEP_ALWAYS` aren't touched either: they can't be received again. But they do count among the last `keep`.
- A result isn't touched if the mark isn't shorter than its content. This also means that what's already been cleared isn't cleared again.
- Only `content` is replaced. The block, its `tool_use_id` and `is_error`, the order and the calls themselves stay, otherwise the provider will reject the request.
- If fewer than `at_least` characters would be freed in total, change nothing: return the messages and 0. A small saving isn't worth a lost cache.
- Don't change the given messages: make new dictionaries for what has changed.

The last check plays a run of 40 steps and counts its price by a simple rule: the part of the request that's the same as in the previous one costs a tenth. Look at how clearing at every step loses to clearing rarely.

## Expected output

```text
[cleared: search {"city": "Київ", "text": "зала"}; call it again if you need it]
freed: 2155
   [cleared: read {"path": "plan.md"}; call it again if you need 
   The budget is 8000 UAH, no more. The budget is 8000 UAH, no mo
   ok
   [cleared: search {"city": "Київ", "text": "зала"}; call it aga
   no file no file no file no file no file no file no file no fil
   the budget the budget the budget the budget the budget the bud
the history is untouched: True | messages: 13 | errors: [False, False, False, False, True, False]
the calls are in place: True
once more: 0 | too little: 0 | keep everything: 0
keep nothing: True
never: 289,668 | at every step: 314,397 | every 10 steps: 205,223
```
