Place `n` queens on an `n × n` board so that none attacks another: not in one row, column or diagonal.

- `queens(n)`: the first solution, as an array in which the element `i` is the column of the queen in row `i` (try columns from 0). `null` if there isn't one;
- `countQueens(n)`: the number of all solutions.

## Expected output

```text
[ 1, 3, 5, 0, 2, 4 ]
.Q....
...Q..
.....Q
Q.....
..Q...
....Q.
null [ 0 ]
1 0 0 2 10 4 40 92
```
