Build a tiny search engine. `buildIndex(docs)` takes documents `{ id, text }` and returns an object with `termCount()`, `postings(term)` and `search(query)`.

**Tokenising** (for documents and queries alike): lowercase the text, split on every character that isn't a letter `a–z` or digit `0–9`, drop empty tokens and these stop words: `a an the is in of to as for after used`.

**Index**: for each term, map each document id that contains it to its **term frequency** (how many times the term occurs in that document), in document order.

- `termCount()` returns the number of distinct terms.
- `postings(term)` returns `id:tf` pairs separated by spaces, e.g. `1:1 2:1 5:2`.
- `search(query)`: tokenise the query and remove duplicate terms. If there are no terms, or any term is missing from the index, return `[]`. Otherwise keep only documents that contain **all** terms (AND) and score each: the sum over the query terms of `tf × Math.log(N / df)`, where `N` is the number of documents and `df` the number of documents containing the term. Return `{ id, score }` objects sorted by score (highest first), then by id.

## Expected output

```text
terms: 23
postings for 'cache': 1:1 2:1 5:2
cache database -> 5(1.532) 2(1.022)
log -> 3(0.916) 4(0.916)
Followers READS -> 4(4.828)
cache kafka -> no results
the -> no results
```
