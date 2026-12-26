The vectors are computed. They have to live somewhere, together with the text, the metadata and the rights.

## Begin with what you have

For PostgreSQL there's the extension **pgvector**: a type for vectors, operators for distance and indexes.

```sql
CREATE EXTENSION vector;

CREATE TABLE chunks (
  id         text PRIMARY KEY,           -- rules.md#3
  source     text NOT NULL,
  body       text NOT NULL,
  lang       text NOT NULL,
  updated_at timestamptz NOT NULL,
  model      text NOT NULL,              -- which model computed the vector
  embedding  vector(1024) NOT NULL
);

SELECT id, body, 1 - (embedding <=> $1) AS similarity
FROM chunks
WHERE lang = 'uk'
ORDER BY embedding <=> $1
LIMIT 5;
```

| Operator | Distance |
| --- | --- |
| `<=>` | cosine: from 0 (the same direction) to 2 |
| `<->` | Euclidean |
| `<#>` | the dot product with a minus |

All of them are **distances**: the smaller, the closer, so the order is ascending. Without an index this is exact search: PostgreSQL compares the vector with every row that has passed the filter.

What a common database gives:

- a document, its chunks and vectors change in **one transaction**;
- filters, joins and rights with ordinary SQL;
- the backups and monitoring that you already have;
- full-text search next door, which we'll need in the next module.

## When you need a separate one

Qdrant, Weaviate, Milvus, Pinecone, Elasticsearch, OpenSearch and others are made for search. They're worth considering when:

- there are tens or hundreds of millions of vectors, and one server isn't enough;
- the load of the search gets in the way of the main database;
- features are needed that yours doesn't have: complicated filters inside the index, hybrid search out of the box, compression;
- there's no PostgreSQL in the project at all.

The price is one more system that has to be kept in step with the main one: a document deleted here has to disappear there too.

For a small tool the opposite is also fine: a matrix in memory, SQLite with an extension, or a library such as FAISS.

## How much memory

```python
def gigabytes(chunks, dims, bytes_per_number, links=16):
    vectors = chunks * dims * bytes_per_number
    graph = chunks * links * 2 * 8   # a rough price of the links in an HNSW index
    return (vectors + graph) / 1e9

for name, dims, size in [("1024 ordinary numbers", 1024, 4), ("1024 of half precision", 1024, 2), ("512 of half precision", 512, 2)]:
    print(f"{name:<24} 1 million chunks: {gigabytes(1_000_000, dims, size):5.1f} GB, 50 million: {gigabytes(50_000_000, dims, size):6.1f} GB")
```

```text
1024 ordinary numbers    1 million chunks:   4.4 GB, 50 million:  217.6 GB
1024 of half precision   1 million chunks:   2.3 GB, 50 million:  115.2 GB
512 of half precision    1 million chunks:   1.3 GB, 50 million:   64.0 GB
```

This is a rough estimate, but it shows the main thing: a million chunks isn't a frightening number, and the size of a vector matters more than all the other settings. In pgvector the type `halfvec` stores numbers of half precision: usually the quality of the search hardly changes.

An index works quickly while it fits into memory. If it doesn't, each search reads the disk, and the time grows by orders of magnitude.

## Before creating an index

An index for ordinary `vector` in pgvector works for up to 2,000 dimensions, for `halfvec` up to 4,000. So a model with 3072 dimensions means either `halfvec` or shortened vectors. Check such limits before choosing a model, not after a night of computing.

And once more: up to tens of thousands of chunks an index isn't needed at all. If a filter always leaves a small part, for example the documents of one customer, an ordinary index on `customer_id` plus exact search inside is both faster and more exact.
