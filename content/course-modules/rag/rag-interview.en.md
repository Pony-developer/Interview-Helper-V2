RAG is the most frequent practical topic in interviews for AI engineers. They usually ask either "explain X" or "design an assistant for our documents". Here are the questions and the main thing to say.

## Short questions

**When isn't RAG needed?** When everything fits into the prompt, when numbers over all the data are needed (a query to a database), when a live value is needed (a tool), when a style has to be changed (fine-tuning).

**How do you choose the size of a chunk?** By measuring on your own questions. Begin with 200–500 tokens by structure, with headings. Small ones have an exact vector, large ones have context; the compromise is to search by small and give large.

**Why hybrid search?** Embeddings understand synonyms and lose codes and names; words are the other way round. RRF merges by places, so the scales don't have to be brought together.

**How does a bi-encoder differ from a cross-encoder?** The first computes the vectors of a question and a document separately, so documents are processed in advance, and the search is quick. The second reads them together: more exact, but only for dozens of candidates.

**How does HNSW work?** A graph of neighbours with several layers: long jumps at the top, exact steps at the bottom. `ef_search` trades speed for recall. Recall is measured against exact search.

**What happens if you change the embedding model?** Everything has to be recomputed: the spaces are incompatible. A second index is built next to it, compared and switched to.

**How do you fight inventions?** Good search, permission to refuse, references, a check of numbers and sources by code, a judge on a sample. And honestly: it's impossible to remove them completely.

**How do you measure quality?** The search and the answer separately: recall@k and nDCG; faithfulness, correctness and both kinds of refusals. Then a table of the causes of errors.

**What about access rights?** A filter inside the search by the rights from the session. Not in the prompt and not after choosing the best. The same in the cache.

## "Design an assistant for our documents"

Begin with questions and don't rush to draw a vector database:

1. **Who asks and what about?** Show me 20 real questions.
2. **Which documents?** How many, in what formats, how often do they change, who may see what?
3. **What does a mistake cost?** That decides how strict the refusals are and whether a person is needed.
4. **What are the requirements** for time, price and where the data may be sent?

Then estimate the size, because it decides the architecture:

```python
documents, pages, tokens_per_page, chunk = 20_000, 6, 500, 400
total = documents * pages * tokens_per_page
chunks = total // chunk
print(f"{total / 1e6:.0f} million tokens, {chunks:,} chunks")
print(f"vectors of 1024 numbers: {chunks * 1024 * 4 / 1e9:.1f} GB, of half precision: {chunks * 1024 * 2 / 1e9:.1f} GB")
print("into the prompt whole:", "yes" if total < 200_000 else "no", "| one PostgreSQL is enough:", "yes" if chunks < 5_000_000 else "think about it")
```

```text
60 million tokens, 150,000 chunks
vectors of 1024 numbers: 0.6 GB, of half precision: 0.3 GB
into the prompt whole: no | one PostgreSQL is enough: yes
```

Next, draw two flows, **indexing** and **answering**, and go through each step with one sentence of explanation. Finish with what candidates usually forget:

- how you'll learn that it works: a golden set and metrics;
- how the index is updated and what happens when a document is deleted;
- rights, injections, personal data;
- what the user sees when there's no answer or one of the services is down;
- what you'd do in the first version and what you'd put off.

The last point is worth the most. "I'd start with 200 documents, exact search and 50 questions, and add a reranker if recall@50 turns out to be much higher than recall@5" sounds more mature than any list of fashionable names.

## A checklist before release

- [ ] The text of random chunks has been read by a person.
- [ ] There's a golden set, including questions without an answer.
- [ ] The filter on rights is covered by an automatic test.
- [ ] Deletion of a document removes it from the search, checked.
- [ ] Numbers and sources in the answers are checked by code.
- [ ] A failure of the reranker or the embeddings doesn't take down the service.
- [ ] Each request has a trace, and it doesn't live forever.
- [ ] It's known what an answer costs and how long it takes.
