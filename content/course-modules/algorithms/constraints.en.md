In online judges and many interview platforms the task states the **limits**: `1 ≤ n ≤ 10⁵`, a time limit of one or two seconds. Those numbers tell you which complexity the intended solution has, before you have any idea how to solve it.

## The table to remember

Assume about **10⁸ simple operations per second**.

| Max n | Acceptable complexity | Typical techniques |
| --- | --- | --- |
| ≤ 10 | O(n!), O(n·2ⁿ) | all permutations, backtracking |
| ≤ 20–25 | O(2ⁿ), O(n·2ⁿ) | all subsets, bitmask DP |
| ≤ 100 | O(n⁴) | four nested loops |
| ≤ 500 | O(n³) | Floyd–Warshall, interval DP |
| ≤ 5 000 | O(n²) | all pairs, 2D DP |
| ≤ 10⁶ | O(n log n) | sorting, binary search, heap, divide and conquer |
| ≤ 10⁸ | O(n) | one pass, two pointers, hashing, prefix sums |
| > 10⁸ | O(log n) or O(1) | maths, binary search on the answer |

So `n ≤ 10⁵` almost shouts "O(n log n) or O(n)": sort, use a hash map, or a heap. And `n ≤ 20` invites you to try every subset.

## Questions to ask in an interview

An interviewer often gives no limits. Ask:

- **How large can the input be?** Thousands, or billions? Does it fit in memory?
- **What values?** Negative numbers, zero, duplicates, `null`, empty strings, Unicode?
- **Is the input sorted?** Sorted input is a strong hint: binary search or two pointers.
- **What should I return** if there's no answer: `-1`, `null`, an exception?
- **Many queries or one?** If the same data is queried a million times, preprocessing (sorting, prefix sums, an index) pays off.
- **Does it need to be stable / in place / online?** "Online" means elements arrive one by one and you answer after each.

## Hints hidden in the wording

| The wording says | Think of |
| --- | --- |
| "sorted array" | binary search, two pointers |
| "the k largest / smallest / most frequent" | a heap of size k, or quickselect |
| "subarray / substring with …" | sliding window, prefix sums |
| "all combinations / permutations / subsets" | backtracking |
| "how many ways", "minimum cost", "longest …" | dynamic programming |
| "shortest path", "minimum steps" | BFS (unweighted), Dijkstra (weighted) |
| "depends on", "order of tasks" | topological sort |
| "connected", "groups", "merge accounts" | union-find, DFS |
| "parentheses", "next greater", "undo" | stack |
| "in O(1) memory" | two pointers, in-place swaps, bit tricks |
| "prefix", "autocomplete" | trie |
| "intervals", "meetings", "schedule" | sort by start or end, then greedy |

The final module of the course has a fuller version of this map.
