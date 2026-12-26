Keyword search rests on an **inverted index**: instead of reading every document for each query, it stores, for every word, the documents that contain it.

- `build_index(documents)` takes a dictionary of `id: text` and maps every lower-case word to a set of ids;
- `search(index, query)` returns the sorted ids of the documents that contain **all** words of the query, in any case. An empty query finds nothing.

The last check makes sure that searching for an unknown word doesn't add it to the index: remember how a `defaultdict` treats missing keys.

## Expected output

```text
11 [2, 3] [1, 2]
'search': [2, 3]
'vectors SEARCH': [3]
'keyword search exact': [2]
'agents': []
'': []
False
```
