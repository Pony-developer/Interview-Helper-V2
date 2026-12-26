Compress weights in the same way as this is done for language models: whole numbers of 8 or 4 bits plus a scale.

- `quantize(w, bits, per_row)`: `limit = 2^(bits − 1) − 1` (127 for 8 bits, 7 for 4). The scale is `max|w| / limit`, for each row its own, or one for the whole matrix with `per_row=False`; keep two axes in it. The codes are `round(w / scale)` of the type `np.int8`. If a row consists of zeros, let the scale be 1, so as not to divide by zero;
- `restore(codes, scale)`: back to real numbers;
- `relative_error(w, restored)`: the length of the difference divided by the length of `w`;
- `quantize_groups(w, bits, size)`: cut the rows into groups of `size` numbers and quantize each group with its own scale. `restore_groups(codes, scale, shape)` puts the matrix together again;
- `weights_gb(parameters, bits, group)`: the memory of the weights in GB. With groups each one additionally has a scale of 16 bits;
- `best_bits(parameters, memory_gb)`: the most exact variant out of 16, 8 and 4 bits (4 with groups of 32) that takes at most 80% of the memory. If none fits, `None`.

In the middle of the checks one column gets outliers, as happens in real models. Look at what happens to the other weights of a row with one common scale, and how groups help.

## Expected output

```text
[[64, -127, 32, 0], [32, 64, -127, 95]] int8 (2, 1)
one scale for all: [[64, -127, 32, 0], [1, 3, -5, 4]]
4 bits: [[4, -7, 2, 0], [2, 4, -7, 5]]
the error is at most half a step: True
zero stays zero: True | an empty row doesn't break it: True
errors: ['0.007', '0.136', '0.843']
outliers spoil a whole row: 0.84
in groups of 32 only their neighbours: 0.23 (256, 512)
7 billion in 16 bits: 14.0 GB
7 billion in  8 bits: 7.0 GB
7 billion in  4 bits: 3.9 GB
what fits: [16, 8, 4, None]
```
