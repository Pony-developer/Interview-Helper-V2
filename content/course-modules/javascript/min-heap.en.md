Write the class `PriorityQueue` on a binary heap:

- `push(value, priority)`;
- `pop()` returns the value with the **smallest** priority number, or `undefined`;
- `size` is a getter.

`push` and `pop` must be O(log n). In an array, the children of node `i` are at `2i + 1` and `2i + 2`, and its parent is at `(i - 1) >> 1`.

## Expected output

```text
5
fire > call > lunch > email > sleep
undefined
true
```
