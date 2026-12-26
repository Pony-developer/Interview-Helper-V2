Attention doesn't see the order of words. Check this and fix it in two ways: with the codes of the first transformer and with the rotation used by modern models.

- `sinusoidal(n, size)`: a table `(n, size)`. For the pair of columns number `i` the angle is `position / 10000^(2i / size)`; column `2i` gets its sine, column `2i + 1` its cosine;
- `sees_order(f, x, rng)`: take `order = rng.permutation(len(x))` and compare `f(x[order])` with `f(x)[order]`. If they're equal, `f` is blind to the order: return `False`, otherwise `True`;
- `rope(x, positions)`: in the row at position `p` each pair of numbers `(a, b)` = `(x[2i], x[2i + 1])` turns by the angle `p / 10000^(2i / size)`:

```text
a, b → a · cos − b · sin,  a · sin + b · cos
```

There may be any number of axes in front (texts, heads); `positions` belongs to the axis before the last one.

The most important check is the one about the distance: after the rotation, the product of a query and a key at positions 3 and 5 is the same as at 103 and 105.

## Expected output

```text
[[0.0, 1.0, 0.0, 1.0, 0.0, 1.0, 0.0, 1.0], [0.84, 0.54, 0.1, 1.0, 0.01, 1.0, 0.0, 1.0], [0.91, -0.42, 0.2, 0.98, 0.02, 1.0, 0.0, 1.0]]
shape: (50, 8) | all positions differ: True
the most similar is itself: True | only the distance matters: True
plain attention sees the order: False | with codes: True
the lengths stay: True | position 0 stays: True
a quarter turn of the fastest pair: [[0.0, 1.0, 1.0, 0.016]]
only the distance matters: True | and it does matter: True
works for heads: True
```
