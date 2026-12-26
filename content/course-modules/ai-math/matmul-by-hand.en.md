Do once by hand what you'll later leave to NumPy. Matrices here are lists of rows.

- `transpose(M)` turns rows into columns;
- `matmul(A, B)` multiplies `(n, m)` by `(m, k)` and returns `(n, k)`. Element `[i][j]` is the dot product of row `i` of `A` and column `j` of `B`;
- if the inner sizes differ, raise `ValueError("can't multiply (3, 2) by (3, 2)")`.

The checks compare your result with NumPy and test the rule `(AB)ᵀ = BᵀAᵀ`.

## Expected output

```text
[[1, 3, 5], [2, 4, 6]]
[[27, 30, 33], [61, 68, 75], [95, 106, 117]]
[[76, 100], [103, 136]]
True
True
ValueError: can't multiply (3, 2) by (3, 2)
True
```
