Search boxes appear in almost every product, and `LIKE '%term%'` stops working at a few million rows: it can't use a B-tree index, has no ranking, no typo tolerance and no relevance. Search engines are built differently.

## The inverted index

Like the index at the back of a book: for every **term**, a **postings list** of the documents that contain it (with positions and frequencies).

```text
"cache"    → doc1 (tf 1), doc2 (tf 1), doc5 (tf 2)
"database" → doc2, doc4, doc5
```

A query `cache database` intersects the postings lists (AND) or unions them (OR), then ranks the candidates. Postings lists are sorted by document ID and compressed (delta encoding), so intersection is a fast merge.

## Text analysis

Both documents and queries pass through the same **analyser**:

1. Character filtering (strip HTML).
2. **Tokenisation** (split into words; language-specific).
3. Lowercasing, accent folding.
4. **Stop words** removal ("the", "is") (optional nowadays).
5. **Stemming / lemmatisation** ("caching", "cached" → "cach"/"cache").
6. Synonyms ("laptop" ↔ "notebook").

For autocomplete, **edge n-grams** ("lap", "lapt", "lapto"…) index prefixes; for typo tolerance, **fuzzy queries** (Levenshtein distance 1–2) or n-gram indexes.

## Ranking

- **TF-IDF**: a term matters more if it appears often in the document (term frequency) and rarely across the corpus (inverse document frequency, `log(N / df)`).
- **BM25** (the default in Lucene-based engines): TF-IDF with saturation of term frequency and document-length normalisation.
- Business signals: popularity, recency, ratings, personalisation, price, availability, combined in a scoring function or a **learning-to-rank** model.
- Two-stage ranking at scale: retrieve a few thousand candidates cheaply, re-rank the top ones with an expensive model.

## Search engines

Elasticsearch / OpenSearch / Solr (built on Lucene), Vespa, Meilisearch, Typesense, Azure AI Search, Algolia; full-text search in PostgreSQL (`tsvector`) for modest needs.

Architecture of a search cluster:

- An **index** is split into **shards** (each a Lucene index); shards have **replicas** for availability and read throughput.
- A query is **scattered** to one copy of every shard, each returns its top-K, the coordinator **gathers** and merges them.
- New documents are buffered and become searchable after a **refresh** (~1 s): near-real-time.
- Segments are immutable and merged in the background (much like LSM-trees).

## Keeping the index in sync

The search engine is a **derived** store; the database stays the source of truth.

```text
DB ─(CDC / outbox events)─► Kafka ─► indexer workers ─► search cluster
```

- Indexers are idempotent (index by document ID, use versions to ignore stale updates).
- Re-indexing from scratch must be possible: build a new index in the background, then atomically switch an **alias** to it (zero downtime when mappings change).
- Expect seconds of lag; for read-your-writes, the UI can show the user's own new item from the database.

## Semantic and vector search

Modern search adds **embeddings**: documents and queries are converted to vectors by an ML model, and search finds nearest neighbours by cosine similarity. Exact nearest-neighbour search is too slow at scale, so vector databases and engines use approximate indexes (HNSW graphs, IVF, product quantisation). **Hybrid search** combines BM25 keyword scores with vector similarity. This also powers retrieval-augmented generation (RAG) for LLM applications.

## Sizing

- Index size is often 0.5–1.5× the raw text, more with n-grams.
- Shard size guideline: tens of GB per shard; too many small shards waste overhead.
- Queries per second scale with replicas; indexing throughput scales with shards.

## Interview template

"Product search uses OpenSearch with 12 shards × 2 replicas. Product changes flow from PostgreSQL through Debezium and Kafka to indexer workers. The analyser lowercases, stems and applies synonyms; autocomplete uses an edge n-gram field. Ranking is BM25 boosted by popularity and stock availability; the top 200 results are re-ranked by a learning-to-rank model. Full reindexes build a new index and swap an alias."
