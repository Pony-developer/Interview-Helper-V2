Most rejected solutions fail for a handful of predictable reasons. Check this list before you say "done".

## Edge cases to try every time

| Input | Ask yourself |
| --- | --- |
| empty (`[]`, `""`, `null` root) | does the code return the right "nothing" without crashing? |
| one element | do loops with `i + 1` or `n − 1` behave? |
| two elements | the smallest case where order matters |
| all equal / all duplicates | do `<` and `<=` do the right thing? |
| already sorted / reverse sorted | worst cases for quicksort, insertion sort, BST shape |
| negative numbers, zero | sliding windows, products, `%` |
| extreme values | `int.MaxValue + 1`, `Math.Abs(int.MinValue)`, sums of many values |
| no valid answer | do you return −1 / null / an empty list as agreed? |
| very large input | recursion depth, O(n²) hidden in `List.Contains` or `string +=` |

## Classic bugs

- **Off-by-one:** `<` vs `<=` in loops and binary search; inclusive vs exclusive ends; `s.Substring(start, length)` takes a **length**.
- **Integer overflow:** `(lo + hi) / 2`, products, counting pairs.
- **Mutating while iterating:** adding to any collection or removing from a `List` inside `foreach` throws; removing from a `Dictionary` is safe only since .NET Core 3.0.
- **Shared state between test cases:** a `static` memo or visited set that isn't reset.
- **Reference vs copy:** adding `current` instead of `new List<int>(current)` in backtracking.
- **Visited marked too late** in BFS (the queue fills with duplicates).
- **Forgetting disconnected parts** of a graph or the last group of a loop (the final run, the final word).
- **Wrong comparer:** culture-sensitive string comparison, `a - b` overflow in a comparison.
- **Hidden complexity:** `list.Contains`, `list.Insert(0, …)`, `string +=`, `OrderBy` inside a loop, LINQ `Count()` on an enumerable.

## How to test in an interview

1. **Trace the given example** through your code with real values, writing the variables down.
2. **Run the smallest edge cases** in your head: empty, one element.
3. **Check one tricky case** for the specific algorithm: duplicates for two pointers, negative numbers for windows, a cycle for graphs.
4. **Re-read loop boundaries** and return statements.

If you have a real compiler, write the tests as code: a few `Console.WriteLine(Solve(input) == expected)` lines, or a quick xUnit `[Theory]` with `[InlineData]` rows.

## When you're stuck

- Go back to the brute force and look for repeated work.
- Solve a smaller or simpler version (sorted input, no duplicates, k = 1).
- Draw the data structure and walk through by hand.
- Think about which earlier module this resembles.
- Say all of this out loud; the interviewer will often nudge you.

## After the interview

Write down the problems you got and re-solve them at home. The same patterns come back, often in other words, and the second time is always faster.
