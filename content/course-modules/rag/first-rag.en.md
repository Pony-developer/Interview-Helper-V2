Write a small but complete RAG for the shop "Lampa". The search is by words for now; you'll improve it throughout the course.

**In `__init__`** count in how many chunks each word occurs (use `words`). The words that occur in **more than half** of the chunks are `common`: they say nothing about the topic.

**`search(question)`** returns at most `k` pairs `(id, score)`, the best first; equal ones keep their order. The score is the sum of `1 / (the number of chunks with the word)` over the words that the question shares with the chunk, without the common ones. So a rare word weighs more than a frequent one. Chunks with the score 0 aren't returned.

**`ask(question)`** returns a `Trace`:

- if nothing was found, the answer is `NOT_FOUND`, the prompt is empty, and the model **isn't asked**;
- otherwise build a prompt with `make_prompt` from the chunks found, in the order of the search, and ask the model;
- `sources` are the identifiers in square brackets from the answer, without repeats, in order. Leave out those that weren't in the prompt: a model may invent them.

A trace seems superfluous now, but it's the first thing you'll open when an answer turns out to be wrong.

## Expected output

```text
common words: ['lamp', 'the']
rare words weigh more: [('delivery', 1.5), ('returns', 0.5)]
['delivery'] ['delivery'] The delivery costs 80 UAH. [delivery]
['warranty'] ['warranty'] The warranty on every lamp lasts 24 months from the day of purchase. [warranty]
['bulbs'] ['bulbs'] The lamp Aurora takes E27 bulbs up to 60 W. [bulbs]
[] [] The documents don't say. '' | requests: 3
found, but it isn't about that: ['returns', 'delivery'] ['returns'] The customer can return a lamp within 14 days. [returns]
a source that wasn't given: ['delivery']
only k chunks: 1
```
