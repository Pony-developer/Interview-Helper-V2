Exact search compares a question with everything. The idea of IVF is to divide the vectors into groups in advance and look only into the nearest ones.

All the vectors have the length 1, so the similarity is a dot product. `kmeans` and `exact` are ready.

- `IVF.add(vectors)`: each vector goes into the list of its nearest center. The numbers continue through all the calls of `add`: 0, 1, 2…
- `IVF.search(query, k, probes, allowed)`: take the lists of the `probes` nearest centers and compare the query only with the vectors in them. Return the numbers of the `k` best (equal ones by number) and how many vectors were compared. If `allowed` is given, vectors outside this set are skipped **before** the comparison and aren't counted.
- `measure(...)`: the average recall (what share of the `k` found by `exact` the index found as well) and the average share of the compared vectors.
- `enough_probes(...)`: the smallest number of `probes` that gives a recall of at least `target`. Recall doesn't fall when probes are added, so a binary search will do: it needs 7 measurements instead of 100.

In the last check only one document in 200 is suitable. Compare what's left if you filter after the search and inside it.

## Expected output

```text
[[0, 1], [2, 3, 4]]
one list: ([1, 0], 2) | both: ([1, 0, 4], 5)
added later: [1, 5]
in all the lists: 20000
probes   1: recall 79.3%, compared 1.1% of the vectors
probes   2: recall 87.8%, compared 2.1% of the vectors
probes   5: recall 94.7%, compared 5.0% of the vectors
probes  10: recall 98.0%, compared 10.0% of the vectors
probes 100: recall 100.0%, compared 100.0% of the vectors
for a recall of 0.8: probes 2
for a recall of 0.95: probes 6
for a recall of 1.0: probes 37
10 results are needed. Filter after the search: 0.1 left, inside it: 5.3
```
