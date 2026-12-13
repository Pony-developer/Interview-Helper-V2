**Backtracking** explores every candidate solution by building it step by step and **undoing** the last step when it leads nowhere. It's a depth-first search over a tree of choices.

## The template

```csharp
static void Backtrack(State state, List<Answer> result)
{
    if (IsComplete(state)) { result.Add(Copy(state)); return; }

    foreach (var choice in Choices(state))
    {
        if (!IsValid(state, choice)) continue;   // pruning
        Apply(state, choice);                    // 1. choose
        Backtrack(state, result);                // 2. explore
        Undo(state, choice);                     // 3. un-choose
    }
}
```

Every backtracking solution is this template with four blanks filled in: **when is it complete, what are the choices, what is valid, how to apply and undo**.

Two details that cause most bugs:

- **Copy when recording:** `result.Add(new List<int>(current))`. `current` is shared by all branches and will change.
- **Undo exactly what you did:** `current.RemoveAt(current.Count - 1)`, `used[i] = false`, `sb.Length--`.

## Subsets: take or skip

For each element, two choices: take it or skip it. n elements → 2ⁿ leaves.

```csharp
static void Subsets(int[] a, int i, List<int> current, List<List<int>> result)
{
    if (i == a.Length) { result.Add(new List<int>(current)); return; }
    Subsets(a, i + 1, current, result);         // skip a[i]
    current.Add(a[i]);
    Subsets(a, i + 1, current, result);         // take a[i]
    current.RemoveAt(current.Count - 1);
}
```

```text
                    []
           skip 1 /    \ take 1
               []        [1]
             /   \      /    \
           []    [2]  [1]   [1,2]       ... and one more level for 3
```

Another way to see it: every subset of n elements is an n-bit number. `for (int mask = 0; mask < 1 << n; mask++)` and take element `i` when bit `i` is set. Handy for n ≤ 20.

## Permutations: pick an unused element

Each position can hold any element that isn't used yet: n · (n−1) · … · 1 = n! leaves.

```csharp
static void Permute(int[] a, bool[] used, List<int> current, List<List<int>> result)
{
    if (current.Count == a.Length) { result.Add(new List<int>(current)); return; }
    for (int i = 0; i < a.Length; i++)
    {
        if (used[i]) continue;
        used[i] = true; current.Add(a[i]);
        Permute(a, used, current, result);
        current.RemoveAt(current.Count - 1); used[i] = false;
    }
}
```

## Combinations: only move forward

To choose **k of n** without caring about order, pass a `start` index and only pick elements at or after it. That stops `[1,2]` and `[2,1]` from both appearing.

```csharp
static void Combine(int n, int k, int start, List<int> current, List<List<int>> result)
{
    if (current.Count == k) { result.Add(new List<int>(current)); return; }
    for (int i = start; i <= n; i++)
    {
        current.Add(i);
        Combine(n, k, i + 1, current, result);   // i + 1: each number at most once
        current.RemoveAt(current.Count - 1);
    }
}
```

**Combination sum** (each candidate can be reused) recurses with `i` instead of `i + 1`.

## Complexity

Backtracking is exponential by nature; the output alone can be exponential.

| Problem | Leaves | Total work |
| --- | --- | --- |
| subsets | 2ⁿ | O(n · 2ⁿ) including copying |
| permutations | n! | O(n · n!) |
| k-combinations | C(n, k) | O(k · C(n, k)) |
| N-Queens | far fewer than nⁿ thanks to pruning | exponential |

That's why the constraints of backtracking problems are tiny: n ≤ 10–20. If n is 1 000, the problem wants something else (greedy, DP).
