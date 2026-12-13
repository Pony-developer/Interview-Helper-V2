Two-string DP tables and a palindrome.

1. `Lcs(a, b)`: one longest common subsequence. Fill `dp[i, j]` for the first `i` characters of `a` and `j` of `b`: on a match `dp[i − 1, j − 1] + 1`, otherwise the larger of `dp[i − 1, j]` and `dp[i, j − 1]`. Then walk back from `(n, m)`: on a match, take the character and move diagonally; otherwise move **up** (`i − 1`) when `dp[i − 1, j] >= dp[i, j − 1]`, else left. Build the string from the end.
2. `EditDistance(a, b)`: the Levenshtein distance. The first column is `i` (delete everything), the first row `j` (insert everything); a match copies the diagonal; otherwise `1 +` the smallest of the three neighbours (delete, insert, replace).
3. `LongestPalindrome(s)`: the longest palindromic substring, the first one if several have the same length. Expand around every centre: each letter (odd lengths) and each gap between two letters (even lengths), while the ends match. Only replace the best when a **strictly** longer one is found.

## Expected output

```text
ace GTAB []
3
3 5 3 0
3 4
bab bb a geeksskeeg
3999
```
