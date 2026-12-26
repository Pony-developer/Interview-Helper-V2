Write a vector index with exact search. For tens of thousands of chunks it's enough even for a real app.

`shorten(vectors, dims)`: the first `dims` numbers of each vector, with the length 1 again.

`VectorIndex(dims)`:

- `add(ids, vectors, metas)`: store unit vectors (the function `unit` is ready). A record with a known `id` replaces the old one completely. Vectors of another size are `ValueError("expected 2 numbers, got 3")`;
- `delete(id)`: `True` if there was something to delete;
- `len(index)`: the number of records;
- `search(query, k, where, minimum)`: at most `k` pairs `(id, cosine)`, the best first, and equal ones by `id`. `where` gets the metadata and answers whether the record may be shown. Filter **before** choosing the best: otherwise fewer than `k` would be left. Records with a cosine below `minimum` aren't returned.

Compute the scores with one multiplication, `matrix @ query`: a loop over thousands of vectors would be hundreds of times slower.

At the end the checks cut vectors in which the most important is at the beginning. Look at how the share of the same results changes.

## Expected output

```text
[('returns', 1.0), ('old-returns', 0.995), ('salaries', 0.707)]
a filter: [('returns', 1.0), ('old-returns', 0.995), ('delivery', 0.0)] []
only similar enough: [('returns', 1.0), ('old-returns', 0.995)]
replaced, and equal scores go by id: [('delivery', 1.0), ('returns', 1.0)] 4
deleted: True False [('delivery', 1.0), ('old-returns', 0.995)] 3
ValueError: expected 2 numbers, got 3
an empty one: []
the same as a full sort: True
128 of 256 numbers: 100% of the same results
 64 of 256 numbers: 99% of the same results
 16 of 256 numbers: 63% of the same results
```
