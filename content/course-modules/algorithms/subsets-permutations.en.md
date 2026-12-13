Fill in three backtracking functions. The public methods are ready; write the recursive helpers. Remember: **copy** `current` when you record an answer, and **undo** every change after the recursive call.

1. `BuildSubsets(items, index, current, result)`: when `index` reaches the end, record a copy of `current`. Otherwise first **skip** `items[index]` (recurse with `index + 1`), then **take** it (add, recurse, remove). That order gives `[] [3] [2] [2,3] …`.
2. `BuildPermutations(items, used, current, result)`: when `current` is full, record it. Otherwise try every `i` that isn't `used`, in increasing order: mark it, add it, recurse, then undo both.
3. `BuildCombinations(candidates, start, remaining, current, result)`: the candidates are sorted and each can be used **many times**. When `remaining` is 0, record. Otherwise try every candidate from `start` on; `break` as soon as one is bigger than `remaining`; recurse with the **same** index `i` (so it can be reused) and `remaining − candidates[i]`.

## Expected output

```text
[] [3] [2] [2,3] [1] [1,3] [1,2] [1,2,3]
1 1024
[1,2,3] [1,3,2] [2,1,3] [2,3,1] [3,1,2] [3,2,1]
5040
[2,2,3] [7]
[2,2,2,2] [2,3,3] [3,5]
0
```
