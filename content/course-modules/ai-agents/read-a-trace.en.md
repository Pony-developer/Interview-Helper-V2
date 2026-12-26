A thousand runs a day can't be read by eye. Write a program that finds the suspicious ones and says what to look at.

A trace is a list of events of one run, in order:

- `{"kind": "task", "text": …}`: always the first one;
- `{"kind": "model", "tokens_in": …, "tokens_out": …, "seconds": …}`: a request to the model;
- `{"kind": "tool", "name": …, "args": {…}, "result": …, "error": False, "seconds": …}`;
- `{"kind": "answer", "text": …}`: the last one, if the run reached an answer.

`totals(trace)` returns a dictionary: `model` and `tool` are how many there were, `errors` are how many calls failed, `tokens` are all the tokens (in and out together), `seconds` with an accuracy of 0.1, and `slowest` is the name of the tool on which the most time was spent **in total** (or `None`; if equal, the first by the alphabet).

`diagnose(trace)` returns a list of findings `(step, text)`. The step is the index of the event in the trace. Look for:

1. **no answer**: the last event isn't `answer`. The step is the last index, the text is `no answer`;
2. **a circle**: the same name, arguments and result for the third time: `circle: read x3`. Report once for each such call, at the third time;
3. **a huge result**: a result longer than `HUGE` characters: `huge result: read, 5000 characters`;
4. **an ignored error**: the last call before the answer failed: `answered right after an error: pay`;
5. **an unsupported number**: a number in the answer that occurs neither in the task nor in any **successful** result: `unsupported number: 9500`. Report each number once, in the order of the answer. Numbers are found by `numbers`.

The findings are sorted by step, and within one step in the order of this list.

`first_seen(trace, text)` returns the index of the first event in which the text occurs (in a task, a result, an answer or in the arguments as JSON with `ensure_ascii=False`), or `None`: that's how one finds where a false fact came from.

## Expected output

```text
--- healthy
   {'model': 2, 'tool': 1, 'errors': 0, 'tokens': 2300, 'seconds': 3.2, 'slowest': 'free_halls'}
--- a circle
   {'model': 5, 'tool': 4, 'errors': 4, 'tokens': 5650, 'seconds': 8.3, 'slowest': 'read'}
   6: circle: read x3
   10: answered right after an error: read
--- invented
   {'model': 2, 'tool': 2, 'errors': 1, 'tokens': 2200, 'seconds': 12.7, 'slowest': 'price'}
   5: answered right after an error: price
   5: unsupported number: 9500
   5: unsupported number: 12.5
--- a huge file
   {'model': 2, 'tool': 3, 'errors': 0, 'tokens': 4100, 'seconds': 3.6, 'slowest': 'read'}
   2: huge result: read, 5000 characters
   5: no answer
--- where from
3 2 2 0 5 None
not reached: [(1, 'no answer')] None
```
