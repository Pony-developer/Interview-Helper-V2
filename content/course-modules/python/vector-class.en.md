An embedding is a vector, and semantic search compares vectors by the angle between them. Write a small `Vector` whose objects work with Python's operators:

- `print(v)` shows `Vector(3, 4)`; `len(v)`, `list(v)` and `v[0]` work;
- vectors with the same values are equal and have the same hash; a vector never equals a tuple;
- `a + b`, `a * 2` and `2 * a` return new vectors;
- `a @ b` is the dot product: the sum of products of the corresponding values; `abs(a)` is the length: the square root of `a @ a`;
- `a.cosine(b)` is `a @ b` divided by the product of the lengths;
- different sizes raise `ValueError("different sizes: 2 and 3")`; for an operand that isn't a vector, return `NotImplemented`, and Python raises the `TypeError`.

## Expected output

```text
Vector(3, 4) Vector(1, 2) 2 [3, 4] 3
Vector(4, 6) Vector(6, 8) Vector(6, 8)
11 5.0
True False False
2
0.9839 1.0
ValueError: different sizes: 2 and 3
TypeError
```
