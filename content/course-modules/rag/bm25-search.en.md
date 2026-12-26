Write a real search by words: with an inverted index, rare words and a penalty for length. The function `terms` is ready.

- `add(id, text)` replaces the document if there's already one with this `id`; `remove(id)` removes all its traces, and an unknown `id` is simply ignored.
- `idf(term)` = ln(1 + (N − n + 0.5) / (n + 0.5)), where N is the number of documents and n is the number of those with the term. It also works for a term that's nowhere.
- `explain(query, id)`: what each **different** term of the query adds to the score of the document: `idf · c · (k1 + 1) / (c + k1 · (1 − b + b · length / average))`, where c is how many times the term occurs in the document. Terms that the document doesn't have aren't included.
- `search(query, k)`: the sum of `explain` for the documents with at least one term of the query. Take the documents from the index, don't go through all of them. The best first, equal ones by `id`.

`explain` isn't only for studying: "why is this in first place?" is the most frequent question about any search, and with BM25 there's an exact answer to it.

## Expected output

```text
rare words weigh more: {'lamp': 0.29, 'return': 1.39, 'e-4071': 1.39, 'sofa': 2.48}
'e-4071': [('error', 1.72)]
'returning lamps': [('returns', 2.8), ('short', 0.46), ('error', 0.36), ('long', 0.16)]
'lamp care': [('short', 1.86), ('long', 0.64), ('returns', 0.48), ('error', 0.36)]
'the sofa': []
'lamp': [('returns', 0.48), ('short', 0.46)]
why: {'lamp': 0.48, 'return': 2.32}
50 repeats aren't 50 times better: [0.26, 0.2, 0.15, 0.11]
without a penalty for length: True
replaced: [] ['error'] 5
removed: ['returns', 'long'] 0.69 | nothing at all: []
```
