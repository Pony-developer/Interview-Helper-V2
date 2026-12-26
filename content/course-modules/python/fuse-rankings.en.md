A hybrid search asks several engines and gets several ranked lists. Merge them:

- `fuse(rankings, *, top=3)`: in every list the first document earns `1` point, the second `1/2`, the third `1/3`, and so on. Add up the points of each document, sort by points from high to low and, for equal points, by name. Return the first `top` as tuples `(name, points)` with the points rounded to 2 decimals;
- `common(rankings)`: the sorted documents that appear in **every** list. `set.intersection(*sets)` takes any number of sets.

Don't change the lists you receive: the last check prints one of them.

## Expected output

```text
[('doc-b', 2.5), ('doc-a', 1.33), ('doc-d', 0.5)]
[('doc-b', 2.5), ('doc-a', 1.33)]
[]
['doc-b']
['doc-a', 'doc-b', 'doc-c']
```
