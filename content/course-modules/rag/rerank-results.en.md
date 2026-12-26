The search has returned candidates in a rough order. Write the second stage.

**`rerank(question, found, model, k, minimum, batch)`**

- `model(question, texts)` returns a score for each text, but takes at most `batch` texts at a time. Send them in the order of the search.
- Discard the results with a score below `minimum`. Sort the rest by score, the best first, and equal ones by `place`. Return at most `k` objects `Found` with the `score` filled in (`dataclasses.replace` makes a copy with a changed field).
- If the model raises `TimeoutError`, return the first `k` as they were: without a reranker the service has to go on working.

**`mmr(query, vectors, k, balance)`** chooses the numbers of vectors one by one. All of them have the length 1. At each step take the one with the greatest value of

`balance · (similarity to the query) − (1 − balance) · (the greatest similarity to those already chosen)`

For the first one there's nobody to compare with, so the second part is 0. Of equal ones take the one with the smaller number.

At the end the checks answer the question "how many candidates should a reranker be given?" on 300 random searches.

## Expected output

```text
one 4 -> 1 1.0
bulbs 5 -> 2 1.0
box 3 -> 3 0.75
separate 2 -> 4 0.65
requests: [3, 3, 1]
only useful ones: ['one', 'bulbs']
nothing fits: [] []
the reranker is down: [('dimmer', '1 -> 1', None), ('separate', '2 -> 2', None)]
balance 1.0 [0, 1, 2]
balance 0.5 [0, 3, 1]
balance 0.0 [0, 4, 3]
more than there is: 5
 3 candidates: the best document is in the first three in 62% of the cases
10 candidates: the best document is in the first three in 89% of the cases
30 candidates: the best document is in the first three in 95% of the cases
```
