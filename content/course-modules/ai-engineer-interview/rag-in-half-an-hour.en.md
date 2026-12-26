A task for half an hour: make a small RAG without libraries and show that it works.

`words(text)` is ready: words in lower case, without the most common ones and without the plural `s`.

`chunks(docs)`: `docs` is a dictionary: a source → a text. A list of pairs `(source, paragraph)`; paragraphs are separated by empty lines, there may be several in a row; spaces at the edges are removed, empty ones are skipped.

`Index(pairs)` with the method `search(question, k)`: a TF-IDF search with cosine similarity. The weight of a word in a text is `count * idf`, where `idf = ln((1 + N) / (1 + df)) + 1`, `N` is the number of chunks, and `df` is the number of chunks with this word. Words of the question that aren't in any chunk are ignored. Return a list of triples `(score, source, paragraph)` by decreasing score, only those with a score greater than 0, `k` at most; if equal, in the order of the chunks. The score isn't rounded.

`answer(question, index, model, k=2, threshold=0.2)`: a dictionary `{"text": …, "sources": […]}`.

- If nothing has been found or the best score is below the `threshold`, return the refusal `{"text": "I don't know", "sources": []}` without calling the model.
- The prompt is made by the ready function `prompt(question, passages)`.
- The model must refer to the passages as `[1]`, `[2]`. If there are no references in its answer, or there's a number which doesn't exist, return the refusal.
- `sources`: the sources of the passages referred to, in the order of their appearance, without repetitions.

`evaluate(cases, index, model, k=2)`: `cases` are pairs `(question, source)`, where `source` is `None` if there's no answer in the documents. A dictionary with 2 decimal places: `search`: the share of questions with a source for which it's among the `k` found; `answers`: the share of the same questions for which it's in `sources` of the answer; `refusals`: the share of questions without a source for which there was a refusal. If there are no such questions, `None`.

## Expected output

```text
chunks: 5 ['delivery.md', 'delivery.md', 'refunds.md', 'refunds.md', 'bonuses.md']
How much does delivery cost? [(0.414, 'delivery.md', 'The courier calls wh'), (0.378, 'refunds.md', 'If the order is late')]
The dish is cold [(0.433, 'refunds.md', 'If a dish is cold or')]
zebra []
limits: 1 2
How much does delivery cost? -> {'text': 'The courier calls when the order is at the door. Delivery costs 60 hryvnias. [1]', 'sources': ['delivery.md']} | the model was called: True
Where do I send a photo if the order is cold? -> {'text': "If a dish is cold or spoiled, send a photo within two hours, and we'll return the money for it. [1] See also [2] and [1].", 'sources': ['refunds.md', 'delivery.md']} | the model was called: True
Can I change bonuses for money? -> {'text': "I don't know", 'sources': []} | the model was called: True
Are bonuses valid for a year? -> {'text': "I don't know", 'sources': []} | the model was called: True
Do you sell flowers? -> {'text': "I don't know", 'sources': []} | the model was called: False
evaluation: {'search': 1.0, 'answers': 0.83, 'refusals': 0.67}
one passage: {'search': 1.0, 'answers': 0.83, 'refusals': 0.67} {'search': 1.0, 'answers': 1.0, 'refusals': None}
```
