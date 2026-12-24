## What happens on a call

Each call pushes a **frame** onto the call stack: the arguments, the local variables and where to return. The frame is popped when the call returns. A recursion n levels deep keeps n frames alive at once, so its memory is **O(depth)** even if it allocates nothing.

```text
Factorial(4)
  Factorial(3)
    Factorial(2)
      Factorial(1) → 1        deepest point: 4 frames on the stack
    → 2 * 1 = 2
  → 3 * 2 = 6
→ 4 * 6 = 24
```

## Stack overflow

A thread's stack is small: about 1 MB by default on Windows, usually 8 MB on Linux. Depending on the frame size, 1 MB is roughly ten thousand levels or a few times more. A recursion over a linked list or a degenerate tree of 100 000 nodes can blow it, and in .NET a `StackOverflowException` **cannot be caught**: the process dies.

Rules of thumb:

- **Logarithmic depth** (balanced trees, binary search, merge sort): safe.
- **Linear depth** (lists, chains, unbalanced trees, DFS on a long path): dangerous for large inputs; use a loop or an explicit stack.

## Turning recursion into a loop

**Tail recursion**, where the recursive call is the very last thing, becomes a loop directly:

```csharp
static int Gcd(int a, int b) => b == 0 ? a : Gcd(b, a % b);

static int GcdLoop(int a, int b)
{
    while (b != 0) { int t = a % b; a = b; b = t; }
    return a;
}
```

C# doesn't guarantee tail-call elimination, so do it yourself when depth matters.

**General recursion** becomes a loop with an explicit `Stack<T>` that holds what the call stack would have held:

```csharp
// Sum of a nested structure without recursion
static int Sum(List<object> root)
{
    int total = 0;
    var stack = new Stack<List<object>>();
    stack.Push(root);
    while (stack.Count > 0)
    {
        foreach (var item in stack.Pop())
        {
            var inner = item as List<object>;
            if (inner != null) stack.Push(inner);
            else total += (int)item;
        }
    }
    return total;
}
```

The explicit stack lives on the heap, which has gigabytes instead of a few megabytes. If you need the depth too, push pairs `(list, depth)`.

## Memoization

When the same subproblem is reached by many paths, remember the answers:

```csharp
static Dictionary<int, long> memo = new Dictionary<int, long>();

static long Fib(int n)
{
    if (n < 2) return n;
    long cached;
    if (memo.TryGetValue(n, out cached)) return cached;
    long result = Fib(n - 1) + Fib(n - 2);
    memo[n] = result;
    return result;
}
```

From O(1.6ⁿ) to O(n). That one idea, recursion plus a cache, is **top-down dynamic programming**, a whole module later in the course.

## Debugging recursion

- Print the arguments with indentation by depth: `Console.WriteLine(new string(' ', depth * 2) + n);`
- Check the base case with the smallest inputs first: 0, 1, empty.
- Make sure every recursive call gets a **strictly smaller** input; `n / 2` with `n = 1` gives 0, fine; `(lo + hi) / 2` with a wrong boundary can loop forever.
