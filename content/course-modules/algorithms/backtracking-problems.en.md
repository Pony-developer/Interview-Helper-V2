## N-Queens

Place n queens on an n × n board so that no two share a row, a column or a diagonal. Place one queen per row; for each row, try every column that isn't attacked.

The O(1) attack check: all cells on one "\" diagonal share `r − c`, all cells on one "/" diagonal share `r + c`. Keep three boolean arrays:

```csharp
static int Place(int row, int n, bool[] cols, bool[] diag1, bool[] diag2)
{
    if (row == n) return 1;                        // all queens placed: one solution
    int count = 0;
    for (int c = 0; c < n; c++)
    {
        if (cols[c] || diag1[row + c] || diag2[row - c + n]) continue;   // attacked: prune
        cols[c] = diag1[row + c] = diag2[row - c + n] = true;
        count += Place(row + 1, n, cols, diag1, diag2);
        cols[c] = diag1[row + c] = diag2[row - c + n] = false;
    }
    return count;
}
```

The `+ n` shifts `r − c` (which may be negative) into a valid index. There are 92 solutions for n = 8.

## Generate parentheses

All strings of n matched pairs. Instead of generating all 2²ⁿ strings and filtering, only make choices that keep the string valid:

- add `(` while fewer than n are open;
- add `)` only while there are more `(` than `)`.

Every leaf is then a valid answer: no wasted branches. The count is the Catalan number: 1, 2, 5, 14, 42, …, 16 796 for n = 10.

## Word search in a grid

Find a word by moving between adjacent cells, never reusing a cell. Start a DFS from every cell; mark the cell as used before going deeper and **restore it** afterwards:

```csharp
char saved = grid[r][c];
grid[r][c] = '#';                         // used on the current path
bool found = Dfs(r + 1, c, i + 1) || Dfs(r - 1, c, i + 1) || Dfs(r, c + 1, i + 1) || Dfs(r, c - 1, i + 1);
grid[r][c] = saved;                       // available again for other paths
```

Marking in place saves a separate `visited` array. For **many** words at once (Boggle), build a trie of the words and walk it alongside the grid (see the trie module).

## Sudoku

Find an empty cell, try digits 1–9 that don't conflict with the row, the column and the 3×3 box (three arrays of bitmasks make the check O(1)), recurse, undo on failure. Choosing the empty cell with the **fewest** options first prunes dramatically.

## Pruning: the art of backtracking

The template explores everything; pruning skips branches that can't succeed:

- **Sort first, then `break`:** in combination sum with sorted candidates, once one candidate exceeds the remaining target, every later one does too.
- **Bounds:** if the best possible completion of this branch can't beat the best answer found so far, stop (branch and bound).
- **Constraint propagation:** after placing something, check whether any remaining slot has zero options.
- **Symmetry:** for N-Queens, try only the first half of the columns in row 0 and double the count.

## Handling duplicates in the input

For `[1, 2, 2]`, naive subsets produce `[1,2]` twice. Sort the input, and at each level skip a value equal to the previous one *at the same level*:

```csharp
for (int i = start; i < a.Length; i++)
{
    if (i > start && a[i] == a[i - 1]) continue;   // the same choice was already tried here
    ...
}
```

The same trick gives unique permutations (with an extra `!used[i - 1]` condition) and combination sum II.

## Backtracking vs dynamic programming

Backtracking **lists** solutions; dynamic programming **counts or optimises** them. "Print all paths" needs backtracking; "how many paths" or "the cheapest path" usually has a DP that avoids enumerating them.
