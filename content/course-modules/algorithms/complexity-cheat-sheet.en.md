## Data structures

| Structure | Access | Search | Insert | Delete | Notes |
| --- | --- | --- | --- | --- | --- |
| array | O(1) | O(n) | O(n) | O(n) | contiguous, cache-friendly |
| dynamic array (`List<T>`) | O(1) | O(n) | O(1)* end, O(n) middle | O(1) end, O(n) middle | *amortized |
| sorted array | O(1) | O(log n) | O(n) | O(n) | binary search |
| singly linked list | O(n) | O(n) | O(1) at head / known node | O(1) after a known node | no random access |
| doubly linked list | O(n) | O(n) | O(1) at a known node | O(1) at a known node | `LinkedList<T>` |
| stack / queue / deque | – | O(n) | O(1) | O(1) | ends only |
| hash table | – | O(1)† | O(1)† | O(1)† | †average; no order |
| balanced BST | O(log n) with subtree sizes, else O(n) | O(log n) | O(log n) | O(log n) | sorted, ranges, floor/ceiling |
| binary heap | O(1) min | O(n) | O(log n) | O(log n) min | build in O(n) |
| trie | – | O(L) | O(L) | O(L) | L = key length |
| union-find | – | ≈O(1) | ≈O(1) union | – | α(n) amortized |
| Fenwick / segment tree | – | O(log n) range query | O(log n) update | – | range aggregates |

## Sorting

| Algorithm | Best | Average | Worst | Memory | Stable |
| --- | --- | --- | --- | --- | --- |
| insertion | O(n) | O(n²) | O(n²) | O(1) | yes |
| selection | O(n²) | O(n²) | O(n²) | O(1) | no |
| merge | O(n log n) | O(n log n) | O(n log n) | O(n) | yes |
| quick | O(n log n) | O(n log n) | O(n²) | O(log n) | no |
| heap | O(n log n) | O(n log n) | O(n log n) | O(1) | no |
| counting | O(n + k) | O(n + k) | O(n + k) | O(n + k) | yes |
| radix | O(d(n + b)) | O(d(n + b)) | O(d(n + b)) | O(n + b) | yes |
| introsort (`Array.Sort`) | O(n log n) | O(n log n) | O(n log n) | O(log n) | no |

## Searching and selection

| Algorithm | Time |
| --- | --- |
| linear search | O(n) |
| binary search | O(log n) |
| quickselect (k-th element) | O(n) average, O(n²) worst |
| heap of size k for top k | O(n log k) |

## Graphs (V vertices, E edges)

| Algorithm | Time | Memory | Use |
| --- | --- | --- | --- |
| BFS / DFS | O(V + E) | O(V) | reachability, components, shortest unweighted |
| topological sort (Kahn / DFS) | O(V + E) | O(V) | dependencies, DAG check |
| Dijkstra (binary heap) | O((V + E) log V) | O(V + E) with stale entries | shortest paths, weights ≥ 0 |
| Bellman–Ford | O(V · E) | O(V) | negative weights, negative cycles |
| Floyd–Warshall | O(V³) | O(V²) | all pairs, small graphs |
| Kruskal | O(E log E) | O(V) | minimum spanning tree |
| Prim (binary heap) | O(E log V) | O(V + E) with stale entries | minimum spanning tree |

## Common DP problems

| Problem | Time | Memory (optimised) |
| --- | --- | --- |
| Fibonacci / stairs | O(n) | O(1) |
| coin change (amount A, c coins) | O(A · c) | O(A) |
| longest increasing subsequence | O(n log n) | O(n) |
| LCS / edit distance | O(n · m) | O(min(n, m)) |
| 0/1 knapsack (capacity W) | O(n · W) | O(W) |
| grid paths | O(rows · cols) | O(cols) |
| travelling salesman (bitmask) | O(2ⁿ · n²) | O(2ⁿ · n) |

## Strings (text n, pattern m)

| Algorithm | Time |
| --- | --- |
| naive search | O(n · m) worst |
| KMP | O(n + m) |
| Rabin–Karp | O(n + m) expected |
| trie lookup | O(m) |
| longest palindromic substring (expand) | O(n²) |

## Backtracking

| Problem | Time |
| --- | --- |
| subsets | O(n · 2ⁿ) |
| permutations | O(n · n!) |
| combinations C(n, k) | O(k · C(n, k)) |
