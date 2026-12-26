There are two lists of results: by words and by meaning. Make one of them, in two ways, and compare.

- `rrf(rankings, weights, k)`: each list gives an id `weight / (k + place)`, places are counted from 1. Without `weights` they're all 1. Return pairs (id, sum), the best first, equal ones by id.
- `scaled(scores)`: bring the scores to the range from 0 to 1: `(s − min) / (max − min)`. If they're all equal, each gets 1.0. An empty dictionary stays empty.
- `blend(first, second, alpha)`: `alpha · first + (1 − alpha) · second` after scaling. If an id is missing from one of the lists, it gets 0 there. The order is as in `rrf`.
- `per_document(ids, n)`: leave at most `n` chunks from one document, keeping the order. The document is what stands before `#`.

Look at the check "one outlier": one huge BM25 score made the others almost equal to zero. And at the last lines: on six questions the two searches fail in different places, and together they do better than each of them.

## Expected output

```text
[('returns', 0.0325), ('error', 0.0323), ('money', 0.0161), ('care', 0.0159), ('delivery', 0.0156)]
the words matter three times more: ['error', 'returns', 'care', 'money', 'delivery']
a small k trusts the first places: ['a', 'b', 'c'] ['b', 'a', 'c']
one list is empty: ['returns', 'money', 'error', 'delivery'] []
{'a': 1.0, 'b': 0.0, 'c': 0.5} {'a': 1.0, 'b': 1.0} {}
[('c', 0.73), ('a', 0.5), ('b', 0.5), ('d', 0.0)]
one outlier: [('b', 0.51), ('a', 0.5), ('c', 0.25)]
different documents: ['rules#1', 'faq#0', 'price#4'] ['rules#1', 'rules#2', 'faq#0']
found in the first 1: {'words': 3, 'meaning': 2, 'both': 5} of 6
found in the first 2: {'words': 3, 'meaning': 4, 'both': 6} of 6
```
