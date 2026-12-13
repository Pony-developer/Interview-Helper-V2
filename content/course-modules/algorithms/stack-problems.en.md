Three stack classics.

1. `IsBalanced(s)`: are the brackets `()[]{}` balanced and properly nested? The starter only counts brackets, so it accepts `"([)]"` and `"}{"`. Use a `Stack<char>` of openers; a closer must match the opener on top.
2. `EvalRpn(expression)`: evaluate an expression in **Reverse Polish Notation**; tokens are separated by single spaces. A number is pushed; an operator `+ - * /` pops the right operand, then the left one, and pushes the result. Integer division truncates toward zero, as C#'s `/` does.
3. `MinStack`: a stack whose `Min()` is **O(1)**. The starter calls LINQ's `Min()`, which scans everything. Keep a second stack `mins` where every level holds the minimum of all values up to it: on `Push(x)` push `Math.Min(x, mins.Peek())` (or `x` if it's empty), and pop both stacks together.

## Expected output

```text
"()[]{}" True
"([{}])" True
"(]" False
"([)]" False
"((" False
"" True
"}{" False
14
6
22
-3
5 3 3 3 3 1
1->3 8->3 3->3 7->3 3->5
```
