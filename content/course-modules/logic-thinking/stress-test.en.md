Write a tool that attacks a function with small inputs.

- `lists(values, maxLength)` returns all lists made of `values` with lengths from 0 to `maxLength`: shorter lists first; lists of the same length in the order in which the values are given (like counting).
- `attack(fast, slow, inputs)` returns the first input for which the two functions give different results, or `null`.

`slowMax` is simple and obviously right. They compute the largest sum of a non-empty run of neighbouring elements. Two of the three "clever" versions contain a classic mistake; your tool should show it with the smallest example.

**Hint.** Every list of length n + 1 is a list of length n plus one more value. That's induction, and it's also the loop.

## Expected output

```text
[[],[0],[1],[0,0],[0,1],[1,0],[1,1]]
121
[-1]
[-1,2]
null
```
