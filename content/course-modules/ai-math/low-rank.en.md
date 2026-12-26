A table of ratings, a layer of a neural network, a set of pictures: such matrices are often much simpler than their size. Compress one with SVD.

- `compress(M, rank)` returns two matrices of the shapes `(n, rank)` and `(rank, m)`, whose product is the best approximation of `M`. Take the first `rank` columns of `U`, multiplied by the singular values, and the first `rank` rows of `Vᵀ`;
- `rank_for(M, keep)` returns the smallest rank that keeps the share `keep` of the "energy", the sum of the squared singular values. Compare with a tolerance of `1e-12`, because of rounding.

The ratings were made from three hidden features and a little noise. See what happens to the error at rank 3.

## Expected output

```text
1 (40, 1) (1, 30) numbers: 70 of 1200 error: 0.703
2 (40, 2) (2, 30) numbers: 140 of 1200 error: 0.483
3 (40, 3) (3, 30) numbers: 210 of 1200 error: 0.030
10 (40, 10) (10, 30) numbers: 700 of 1200 error: 0.020
keep 50%: rank 1
keep 90%: rank 3
keep 99%: rank 3
keep 100%: rank 30
1
```
