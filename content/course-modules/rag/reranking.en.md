A search by embeddings compares two vectors computed **separately**: the document knew nothing about the question when it was squeezed into a thousand numbers. That's quick, but details are lost. A reranker reads the question and the document **together** and answers one thing: how well does this text fit this question?

## Two stages

```python
stages = [("search among everything", 1_000_000, 0.00002), ("rerank everything", 1_000_000, 2.0), ("rerank 50 candidates", 50, 2.0)]
for name, documents, ms in stages:
    seconds = documents * ms / 1000
    print(f"{name:<24} {seconds:>8,.2f} s")
```

```text
search among everything      0.02 s
rerank everything        2,000.00 s
rerank 50 candidates         0.10 s
```

The numbers are conditional, but the ratio is right: reading a million documents for each question would take half an hour. So the work is divided:

1. **the search** quickly chooses 30–100 candidates. Its task is not to lose the needed: we look at **recall**;
2. **the reranker** carefully puts them in order and leaves 3–10. Its task is to raise the best: we look at the first places.

If the needed document isn't among the candidates, a reranker is powerless. If it's there in 30th place, this is exactly the tool.

## What to use

**A cross-encoder**: a small model that gives a score to a pair of texts. There are services (Voyage, Cohere and others) and open models.

```python
import voyageai

client = voyageai.Client()
question = "Can I return a lamp without the box?"
texts = ["Returns: 14 days.", "The box isn't necessary for a return.", "The box is made of cardboard."]
result = client.rerank(question, texts, model="rerank-3", top_k=2)
for item in result.results:
    print(item.index, item.relevance_score)
```

**A language model** as a judge: "here are 20 passages with numbers, return the numbers of the useful ones". It's more flexible, because the rules can be described in words ("newer versions are better than older"), but slower and dearer. A small, quick model is usually enough.

Which one to take is decided by your questions. Check the language separately: a model that's good in English may be mediocre in Ukrainian.

## A threshold makes sense here

The scores of a reranker answer the question "does this fit?", so it's easier to cut off the unneeded by them than by a cosine. If nothing has passed the threshold, say honestly that there's no answer. The value is chosen on your own examples, and it changes together with the model.

## Variety

The five best passages may turn out to be five copies of the same thought: from the rules, from the FAQ and from three old letters. Then there's no room for the second half of the answer. **MMR** (*maximal marginal relevance*) chooses one at a time: close to the question, but unlike those already chosen.

```text
value = λ · similarity to the question − (1 − λ) · the greatest similarity to the chosen ones
```

With `λ = 1` this is an ordinary order, and the smaller it is, the more variety there is; 0.5–0.8 is a usual choice. For a question about a single fact MMR isn't needed. For "what are the pros and cons" and "compare", it's useful.

Simpler means also work: remove exact copies, limit the number of chunks from one document, prefer the newer of two versions.

## What it costs

A reranker adds tens or hundreds of milliseconds and one more service that may fail. So:

- set a **timeout** and in case of failure give the results in the order of the search: it's worse, but it works;
- limit the length of the passages and the number of candidates;
- measure whether there's a gain at all. If the needed is already in the first three in 95% of cases, a reranker will only slow things down.

As a rule, though, it's the second most profitable improvement after hybrid search: one call, no re-indexing.
