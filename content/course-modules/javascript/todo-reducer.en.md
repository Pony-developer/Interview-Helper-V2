Write a pure function `reducer(state, action)` for a to-do list. The state is an array of `{ id, text, done }`.

- `add` with `text`: append a task with `id` one greater than the largest (1 for an empty list);
- `toggle` with `id`: flip `done`;
- `remove` with `id`;
- `clearDone`: remove everything done;
- anything else: return **the same** state.

Never change the state. If `toggle` or `remove` doesn't find the id, return the same array. Unchanged tasks must stay the same objects.

## Expected output

```text
[
  { id: 1, text: 'Learn closures', done: true },
  { id: 2, text: 'Learn promises', done: false }
]
0 1 false true
true true
[ 1 ]
[ 'Learn promises' ]
```
