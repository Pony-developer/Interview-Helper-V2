The shop has thousands of chunks, and every night a few of them change. Write an embedder that doesn't pay for the same thing twice.

`embed(texts, input_type)` returns a matrix: the row `i` is the vector of the text `i`, with the length 1, type `float32`.

- First check all the texts. If one is empty or has only spaces, `ValueError("text 1 is empty")`; if it's longer than `max_tokens`, `ValueError("text 0 is too long: 11 tokens")`.
- What's in the `cache` isn't requested. Repeated texts within one call are sent once.
- The key of the cache has to distinguish the model, `input_type` and the text: a hash of all three.
- The rest is sent in batches in the order the texts appear: a batch is filled while there are at most `max_items` texts and at most `max_tokens` tokens in total.
- `api(texts, model=…, input_type=…)` returns a list of dictionaries with `index` and `embedding`, and **not necessarily in order**.
- Save each batch in the cache at once. If the next one fails, the finished work isn't lost, and a repeated call continues from there. Let the error out.

## Expected output

```text
(8, 3) float32 | requests: [2, 3, 2] | saved: 7
every vector has the length 1: True | the same text, the same vector: True
only the new one was sent: [2, 3, 2, 1] | the order is kept: True
a query is another vector: [2, 3, 2, 1, 1] [0.6, 0.8, 0.03] [0.6, 0.8, 0.0]
another model doesn't take old vectors: [2, 3, 2, 1, 1, 1]
ConnectionError: try later | not lost: 3
(5, 3) [3, 2]
ValueError: text 1 is empty
ValueError: text 0 is too long: 11 tokens
nothing to do: 0 [3, 2]
```
