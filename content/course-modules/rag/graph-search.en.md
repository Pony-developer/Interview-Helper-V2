Look inside HNSW: write a search that walks through a graph of neighbours. We'll leave out the upper layers: the main idea works without them.

**`Graph.search(query, k, width)`** begins with the vector number 0 and keeps two things: the candidates from which it hasn't walked yet, and the `width` best vectors found so far. Repeat:

1. take the best candidate. If it's worse than the worst of the best ones, and there are already `width` of them, stop: it won't get better from here;
2. compare the query with its neighbours that haven't been seen yet, and add their number to `self.compared` (the starting vector counts too);
3. a neighbour that's better than the worst of the best, or for which there's still room, becomes a candidate and gets among the best; if there are more than `width`, throw out the worst.

Return the numbers of the `k` best. The similarity is a dot product. Two heaps from `heapq` are convenient here: for the greatest number on top, store it with a minus.

**`build(vectors, links, width)`** adds the vectors one by one. For a new one find `links` nearest among those already added (with the same `search`) and link them **both ways**. If someone has more than `2 * links` neighbours, leave the nearest `2 * links`.

The check with a "local peak" shows why `width` is needed: a search that only goes uphill gets stuck.

## Expected output

```text
step by step along a chain: [5, 4] | compared: 7
a graph: [4] [4] | exact: [4]
a local peak: [1] [3] | exact: [3]
most links go both ways: True | nobody has more than 16: True
width  10: recall at least 85%, compared at most 10% of the vectors
width  30: recall at least 95%, compared at most 20% of the vectors
width 100: recall at least 100%, compared at most 40% of the vectors
```
