Can a word be spelled in a grid of letters by moving **up, down, left or right**, using every cell at most once on the path?

1. `Exists(grid, word)`: try to start the word at every cell.
2. `Dfs(grid, word, index, r, c)`: does `word[index..]` start at cell `(r, c)`?
   - if `index == word.Length`, the whole word has been matched: `true`;
   - if `(r, c)` is off the grid or the letter doesn't match `word[index]`: `false`;
   - otherwise **mark** the cell (`grid[r][c] = '#'`), try the four neighbours with `index + 1`, then **restore** the letter, and return whether any neighbour succeeded.

The program prints the grid after all searches: if you forget to restore a cell, it shows.

## Expected output

```text
ABCCED True
SEE True
ABCB False
ESCFDA True
Z False
ABCESEEEFS False
ABCESFCSADEE
False True
```
