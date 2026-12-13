Three classic sliding-window problems. Each must run in **O(n)**.

1. `MaxSumOfK(a, k)`: the largest sum of `k` consecutive numbers (`1 ≤ k ≤ a.Length`). Compute the first window, then slide it: add the element that enters, subtract the one that leaves. Numbers can be negative.
2. `LongestUnique(s)`: the length of the longest substring without repeating characters. Keep the last position of every character in a `Dictionary<char, int>`; when the current character was seen **inside** the window, jump `left` past it.
3. `ShortestWithSum(a, target)`: all numbers are positive. Return the length of the shortest contiguous subarray whose sum is **at least** `target`, or 0 if there is none. Grow the window to the right; while the sum is big enough, record the length and shrink from the left.

## Expected output

```text
9
-3
8
"abcabcbb" -> 3
"bbbbb" -> 1
"pwwkew" -> 3
"" -> 0
"abba" -> 2
"dvdf" -> 3
2
1
0
```
