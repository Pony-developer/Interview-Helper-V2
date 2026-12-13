Two-string problems use a table `dp[i, j]` for "the answer for the first i characters of a and the first j characters of b". An extra row and column for the **empty prefix** make the base cases trivial.

## Longest common subsequence (LCS)

A subsequence keeps the order but may skip characters: "ace" is a subsequence of "abcde".

```text
dp[i, j] = dp[i − 1, j − 1] + 1                     if a[i − 1] == b[j − 1]   (use the matching character)
dp[i, j] = max(dp[i − 1, j], dp[i, j − 1])          otherwise                 (skip a character of a or of b)
```

O(n · m) time and memory. To get the subsequence itself, walk back from `dp[n, m]`: on a match take the character and go diagonally; otherwise go towards the larger neighbour.

LCS is behind `diff` and Git's merge (the lines both versions share), DNA alignment, and "minimum deletions to make two strings equal" (`n + m − 2·LCS`).

## Edit distance (Levenshtein)

The fewest inserts, deletes and replacements that turn a into b:

```text
dp[i, 0] = i        (delete all i characters)
dp[0, j] = j        (insert all j characters)
dp[i, j] = dp[i − 1, j − 1]                                     if a[i − 1] == b[j − 1]
dp[i, j] = 1 + min(dp[i − 1, j],       // delete a[i − 1]
                   dp[i, j − 1],       // insert b[j − 1]
                   dp[i − 1, j − 1])   // replace a[i − 1] with b[j − 1]
```

"horse" → "ros" is 3; "kitten" → "sitting" is 3. Uses: spell checkers and "did you mean", fuzzy matching of customer names during data migration or **duplicate detection** in a CRM ("Contoso Ltd" vs "Contoso Limited"), comparing versions of text.

Memory can drop to two rows (or one row plus a variable) because each row only reads the previous one.

## Palindromes

- **Longest palindromic substring:** expand around each of the 2n − 1 centres (a letter, or the gap between two letters) while the ends match: O(n²) time, O(1) memory, simpler than a DP table. (Manacher's algorithm does it in O(n).)
- **Longest palindromic subsequence:** the LCS of s and its reverse, or `dp[i, j]` over the substring `s[i..j]`.
- **Fewest cuts to split a string into palindromes:** precompute `isPal[i, j]`, then a 1D DP over the cut positions.

## Other two-string shapes

| Problem | State |
| --- | --- |
| is s a subsequence of t? | two pointers, no DP needed |
| the number of distinct subsequences of t in s | `dp[i, j]` += `dp[i − 1, j − 1]` on a match |
| interleaving strings | `dp[i, j]` = can the first i of a and j of b form the first i + j of c |
| wildcard / regular expression matching | `dp[i, j]` over the text and the pattern, `*` can match empty or more |
| shortest common supersequence | `n + m − LCS`, rebuilt from the LCS table |
