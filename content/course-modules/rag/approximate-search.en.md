With millions of vectors, comparing with each one takes too long. **Approximate nearest neighbour** (ANN) indexes look only at a small part and nearly always find the same. The price is that sometimes something is missed.

## IVF: groups

The vectors are divided into groups around centers, as with k-means. During a search only the few nearest groups are looked through.

- `lists`: how many groups. For pgvector the recommendation is the number of rows / 1000 up to a million rows, and the square root of it above.
- `probes`: how many groups to look into. More means more exact and slower.

It's built quickly and takes little memory. But the centers are found from the data, so **the table has to be filled first**, and after big changes the index is rebuilt.

## HNSW: a graph

Each vector is linked with several close ones, and above there are thinner layers with long links, like motorways above streets. A search begins at the top, jumps towards the goal and goes down.

- `m`: how many links (16 by default in pgvector);
- `ef_construction`: how carefully the links are chosen when building (64);
- `ef_search`: how many candidates are kept during a search (40). It mustn't be less than the number of results you need.

It's more exact at the same speed, doesn't need data in advance and accepts new rows well. But it's built more slowly and takes more memory. Today it's the usual choice.

```sql
CREATE INDEX CONCURRENTLY ON chunks USING hnsw (embedding vector_cosine_ops);

SET hnsw.ef_search = 100;
SELECT id FROM chunks ORDER BY embedding <=> $1 LIMIT 20;
```

`CONCURRENTLY` lets others write to the table while the index is being built. The index is used only if the query has `ORDER BY` with **the same** operator as in the index (`vector_cosine_ops` is for `<=>`) and a `LIMIT`. Check with `EXPLAIN`.

## Compression

Numbers can be stored roughly: in 16 bits, in 8 or even in one.

```python
import numpy as np

rng = np.random.default_rng(0)
centers = rng.normal(size=(200, 256))
vectors = centers[rng.integers(0, 200, 10_000)] + 0.8 * rng.normal(size=(10_000, 256))
vectors /= np.linalg.norm(vectors, axis=1, keepdims=True)
queries = vectors[:100] + 0.03 * rng.normal(size=(100, 256))

def recall(find):
    exact = [set(np.argsort(-(vectors @ q))[:10]) for q in queries]
    return np.mean([len(e & set(find(q))) / 10 for e, q in zip(exact, queries)])

whole = np.round(vectors * 127 / np.abs(vectors).max())
bits = vectors > 0
def by_bits(q, n):
    return np.argsort(np.count_nonzero(bits != (q > 0), axis=1), kind="stable")[:n]
def two_stages(q, n=100):
    rough = by_bits(q, n)
    return rough[np.argsort(-(vectors[rough] @ q))[:10]]

print(f"8 bits, 4 times smaller:      recall {recall(lambda q: np.argsort(-(whole @ q))[:10]):.0%}")
print(f"1 bit, 32 times smaller:      recall {recall(lambda q: by_bits(q, 10)):.0%}")
print(f"1 bit, then 100 full vectors: recall {recall(two_stages):.0%}")
```

```text
8 bits, 4 times smaller:      recall 98%
1 bit, 32 times smaller:      recall 47%
1 bit, then 100 full vectors: recall 100%
```

One bit on its own is too rough. But if you take 100 candidates by bits and then order them by the full vectors, nearly everything comes back. **A cheap rough stage, then an exact one for a few candidates** is a principle you'll meet more than once in search.

## Filters and approximate indexes

An index gives, say, 40 nearest candidates, and only then does the database apply `WHERE`. If one row in a hundred passes the filter, nothing may be left. Ways out:

- **iterative scans**: the index goes on giving candidates until there are enough (`SET hnsw.iterative_scan = strict_order`);
- an ordinary index on the field, if the filter leaves few rows: then exact search among them;
- a **partial index** (`WHERE lang = 'uk'`) for several frequent values;
- **partitions** by customer, if there are many of them;
- databases that take the filter into account while walking through the graph.

## Measure recall

An approximate index doesn't report what it missed. Take a hundred real questions, turn off the index (`SET enable_indexscan = off` in a transaction), get the exact answer and compare. Do it after building, after changing the settings, and when the data have grown several times.

And remember that this is recall **relative to exact search**. If the embedding model itself puts the needed chunk in 80th place, a perfect index will honestly return 20 unneeded ones.
