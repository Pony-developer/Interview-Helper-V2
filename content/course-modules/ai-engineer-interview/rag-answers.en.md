RAG is asked about in almost every conversation: it's the most widespread thing that AI engineers build. A person who's only read about it and a person who's done it can be told apart from the third question.

## Explain it in a minute

> "Before a question there's preparation: documents are cleaned, cut into chunks, and for each an embedding is calculated and stored in an index together with its source and access rights. When a question comes, we search for suitable chunks by meaning and by words, merge the results, rerank them, put the best ones into the prompt and ask to answer only from them, with references. Then we check the references. The search and the answers are measured separately."

It's worth being able to draw this from memory: two lines, "in advance" and "at the time of a question".

## What's asked next

**How do you choose the size of a chunk?** By measuring. I start with sections of a document, 200–500 tokens, with a small overlap, and check on questions whether the right one is found. A chunk must be understandable without its neighbours, so I add the title of the section to it.

**Why are words needed if there are embeddings?** Embeddings understand the meaning but miss exact things: the article number, the name of a function, a rare surname. BM25 is good at exactly those. The two lists are merged by ranks (RRF).

**What does a reranker give?** The first search is quick and rough, over all the documents. A reranker reads the question and a chunk together, more accurately but slowly, so it's given only 50 candidates.

**How does an approximate search work?** HNSW is a graph where you go from a neighbour to a neighbour ever closer. It's many times faster than going through everything, but it sometimes misses. For fewer than about a hundred thousand vectors an exact search is usually enough.

**How are documents kept secret from other people?** Rights are checked **in the search**, by a filter, and not by a request in the prompt. What the model hasn't received, it can't tell.

**What about updating?** We compare hashes of the documents, recalculate the changed ones, delete the deleted ones. When the embedding model changes, everything has to be recalculated.

## "The RAG answers badly. Where will you look?"

Separate the search from the answer. Take 50 bad cases and look whether the needed chunk is among those found.

```python
def result(search, answer):
    return search * answer                      # a good answer needs both: the chunk is found, and it's used correctly

now = result(0.70, 0.95)
print(f"now: {now:.2f}")
print(f"a perfect model: {result(0.70, 1.00):.2f}")
print(f"a better search: {result(0.90, 0.95):.2f}")
```

```text
now: 0.66
a perfect model: 0.70
a better search: 0.85
```

If the search finds the right one in 70% of cases, a more expensive model will hardly help. That's why "let's take a more powerful model" is a weak answer, and "let's measure the search separately" is a strong one.

- **Not found**: the document isn't in the index, it's cut badly, the question is in other words, an extra filter.
- **Found but not used**: too much noise in the context, contradicting versions, the prompt.
- **Used but invented**: there's no permission to refuse, no check of quotations.

## "Why RAG if the context is a million tokens?"

A favourite question. For ten documents it may indeed not be needed: put them in the prompt and cache them. RAG is needed when there are more documents than fit, when they have different access rights, when the price and the speed matter, or when an exact reference to the source is required. An honest "here it isn't needed" makes a very good impression.
