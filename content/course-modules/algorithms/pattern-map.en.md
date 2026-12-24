Read the problem, find the signal, pick the technique. This map summarises the whole course.

## By the shape of the input

| Input | First ideas |
| --- | --- |
| sorted array | binary search, two pointers |
| unsorted array, need pairs or counts | hash map; or sort first |
| contiguous subarray / substring | sliding window (non-negative values), prefix sums + hash map (any values), Kadane |
| intervals | sort by start (merge) or by end (greedy selection), sweep line |
| linked list | dummy head, fast/slow pointers, reversal |
| tree | DFS recursion (post-order to combine children), BFS for levels |
| binary search tree | inorder = sorted; go left/right by comparison |
| graph / grid / dependencies | BFS (shortest unweighted), DFS (components, cycles), topological sort, union-find, Dijkstra |
| strings with a small alphabet | `int[26]` counts, sliding window, trie |
| stream of numbers | heap (top k, median), running aggregates |
| matrix | treat as a grid graph, 2D DP, prefix sums |

## By the question

| The question asks for… | Technique |
| --- | --- |
| top / smallest / largest **k** | heap of size k, quickselect, bucket sort |
| the **k-th** element in sorted data | binary search (on index or on value) |
| **all** combinations, permutations, subsets, paths | backtracking |
| **how many ways**, **min / max cost**, **longest / shortest** with choices | dynamic programming |
| **minimum steps** to transform / reach | BFS |
| **is it possible** to finish with dependencies | cycle detection, topological sort |
| **connected** groups, merging by shared keys | union-find, DFS |
| **next greater / smaller** element | monotonic stack |
| max/min of every **window** | monotonic deque |
| **minimise the maximum** / maximise the minimum | binary search on the answer |
| matching brackets, nested structures, undo | stack |
| prefix lookup, autocomplete | trie |
| range sums with updates | Fenwick tree, segment tree |
| O(1) extra memory | two pointers, in-place swaps, XOR, using the array as a hash map |
| "every element appears twice except…" | XOR |
| "occurs more than n/2 times" | majority vote |
| random elements of a stream, a fair shuffle | reservoir sampling, Fisher–Yates |

## By the constraints

| n | Target |
| --- | --- |
| ≤ 12 | O(n!) permutations |
| ≤ 20 | O(2ⁿ) subsets, bitmask DP |
| ≤ 500 | O(n³) |
| ≤ 5 000 | O(n²) |
| ≤ 10⁶ | O(n log n) |
| ≤ 10⁸ | O(n) |
| larger | O(log n), O(1), maths |

## Common "upgrades"

| From | To | Using |
| --- | --- | --- |
| O(n²) all pairs | O(n) | hash map of complements, or sort + two pointers |
| O(n · k) every window | O(n) | sliding window, monotonic deque |
| O(n) per range query | O(1) / O(log n) | prefix sums / Fenwick tree |
| O(2ⁿ) recursion | O(n²) or O(n · W) | memoization, DP |
| O(n) "find the next greater" for each | O(n) total | monotonic stack |
| O(n log n) sort for top k | O(n log k) | heap |
| O(n) scan for a minimum each time | O(log n) | heap or `SortedSet` |
| BFS on a weighted graph (wrong) | Dijkstra | priority queue |

When nothing fits, go back to brute force and ask: **what work is repeated?** That repetition is what a data structure or DP removes.
