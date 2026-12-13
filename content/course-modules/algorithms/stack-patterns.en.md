Three families of stack problems come up again and again.

## 1. Matching pairs

Brackets, HTML tags, `begin`/`end` blocks: the **most recent** opener must be closed first, which is exactly LIFO.

```csharp
static bool IsBalanced(string s)
{
    var stack = new Stack<char>();
    foreach (var c in s)
    {
        if (c == '(' || c == '[' || c == '{') { stack.Push(c); continue; }
        if (c != ')' && c != ']' && c != '}') continue;       // ignore other characters
        char want = c == ')' ? '(' : c == ']' ? '[' : '{';
        if (stack.Count == 0 || stack.Pop() != want) return false;
    }
    return stack.Count == 0;                                   // nothing left open
}
```

Three ways to fail: a closer with nothing open (`"}"`), a closer of the wrong kind (`"(]"`), and openers left at the end (`"(("`). A single counter is not enough as soon as there's more than one kind of bracket: `"([)]"` has balanced counts but is invalid.

Related: the **longest valid parentheses** substring (push indexes, not characters), **minimum removals** to make a string valid, **simplify a Unix path** (`/a/./b/../c` → `/a/c`: push directory names, pop on `..`).

## 2. Evaluating expressions

**Reverse Polish Notation** puts the operator after its operands: `3 4 + 2 *` means `(3 + 4) * 2`. No brackets, no precedence: numbers go on the stack, an operator pops two and pushes the result.

```text
token:  3     4      +     2      *
stack: [3]  [3,4]   [7]  [7,2]  [14]
```

Pop order matters for `-` and `/`: the **first** popped is the right operand.

For a normal infix expression (`2 + 3 * (4 - 1)`), Dijkstra's **shunting-yard** algorithm uses two stacks: one for numbers, one for operators. When an operator arrives, first apply every operator on the stack with higher or equal precedence; `(` is pushed, `)` applies operators until the matching `(`. That's how calculators and simple query languages parse formulas.

**Decode strings** such as `3[a2[c]]` → `accaccacc` use the same idea: push the current string and repeat count on `[`, pop and combine on `]`.

## 3. Remembering state to go back to

- **Undo/redo:** every action is pushed to the undo stack; undo pops it, reverts it and pushes it to the redo stack; any new action clears the redo stack.
- **Iterative DFS:** replace recursion with an explicit `Stack<T>` of nodes to visit, which avoids `StackOverflowException` on deep trees.
- **Min/max stack:** store the minimum so far next to every element.
- **Backtracking a path:** push when you go deeper, pop when you return.

```csharp
// Depth-first traversal without recursion
var stack = new Stack<Node>();
stack.Push(root);
while (stack.Count > 0)
{
    var node = stack.Pop();
    Visit(node);
    // push the right child first so the left one is visited first
    if (node.Right != null) stack.Push(node.Right);
    if (node.Left != null) stack.Push(node.Left);
}
```

## Spotting a stack problem

- "valid", "balanced", "nested", "matching";
- process something and possibly **go back** to the previous state;
- "the nearest / previous / next element that is greater or smaller" (monotonic stack, next lecture);
- recursion that is too deep for the call stack.
