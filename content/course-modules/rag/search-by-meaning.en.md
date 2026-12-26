There's a matrix of the chunks' vectors and the vector of a question. Search is one multiplication and a sort.

## Exact search

```python
import numpy as np

chunks = ["Returns: 14 days", "Refund to the card", "Courier delivery", "Bulbs for lamps"]
vectors = np.array([[0.9, 0.1, 0.4], [0.8, 0.2, 0.6], [0.1, 0.9, 0.4], [0.2, 0.3, 0.9]])
vectors /= np.linalg.norm(vectors, axis=1, keepdims=True)
question = np.array([0.9, 0.0, 0.5])
question /= np.linalg.norm(question)

scores = vectors @ question
for i in np.argsort(-scores)[:2]:
    print(f"{scores[i]:.3f}  {chunks[i]}")
```

```text
0.991  Returns: 14 days
0.971  Refund to the card
```

This is called exact, or brute-force, search: the question is compared with everything. It's not a school example but a working solution. Tens of thousands of vectors are compared in milliseconds, the result is always right, and there's nothing to configure. Begin with it.

With unit vectors the cosine, the dot product and the Euclidean distance give **the same order**, so argue about something else.

## What it finds and what it doesn't

Its strength is other words with the same meaning: "get my money back" finds "refund". With a multilingual model a question in Ukrainian finds a document in English.

The weaknesses come from the same source, since the meaning of the whole text is squeezed into one vector:

- **Codes and names**: an order number, an article, `E-4071`, a surname. To the model they're almost the same noise.
- **Negation**: "with a dimmer" and "without a dimmer" are neighbours.
- **Numbers and dates**: "14 days" and "30 days" are close, though for a customer the difference is enormous.
- **A rare term** of your company that the model has never met.
- **Several topics at once**: the vector of a long chunk is an average of everything.

These weaknesses are covered by search by words, so in serious systems both work together. That's the module about hybrid search.

## There's always a "best" one

A search returns the nearest vectors even when there's nothing suitable at all. The idea suggests itself to discard everything below a threshold:

```python
import numpy as np

scores = {"relevant": np.array([0.71, 0.64, 0.58, 0.52, 0.49]), "irrelevant": np.array([0.55, 0.47, 0.41, 0.38, 0.33])}
for threshold in (0.45, 0.5, 0.57):
    kept = {name: int((values >= threshold).sum()) for name, values in scores.items()}
    print(threshold, kept)
```

```text
0.45 {'relevant': 5, 'irrelevant': 2}
0.5 {'relevant': 4, 'irrelevant': 1}
0.57 {'relevant': 3, 'irrelevant': 0}
```

There's no perfect threshold: a low one lets rubbish in, a high one loses what's needed. And the numbers mean something only for one model: with another one, unrelated texts may have 0.7. So:

- choose a threshold on your own questions, including those that have **no answer** in the documents;
- set it cautiously, to cut off the obvious rubbish;
- leave the final word to a reranker and to the model, which is allowed to say "the documents don't have this".

## Filters

"Only in Ukrainian", "only the current version", "only what this employee may see" isn't a matter of meaning but of **metadata**. Don't hope that a vector will take the word "current" into account: filter by a field.

It's important *when* to filter. If you take the 5 best and then discard the forbidden, one may be left, or none, although suitable ones were in 6th and 7th place. In exact search simply filter before sorting. With approximate indexes it's harder, and we'll return to this.

## How many to take

Usually 20–50 candidates are taken from the search, and after reranking 3–10 get into the prompt. Without reranking, begin with 5 and measure. More chunks mean a better chance that the needed one is there, but also more noise, money and time.
