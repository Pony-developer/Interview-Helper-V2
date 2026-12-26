A chunk is the unit of everything that follows: it's found, reranked, put into the prompt and quoted. A good chunk answers one question and is understandable without its neighbours.

## Size: a compromise

```python
# A document of 40 paragraphs; the needed fact is in one of them. What share of a chunk is about it?
for paragraphs in (1, 3, 10, 40):
    signal = 1 / paragraphs
    print(f"{paragraphs:>2} paragraphs in a chunk: {signal:.0%} is about the needed, 5 chunks take {5 * paragraphs * 80:,} tokens")
```

```text
 1 paragraphs in a chunk: 100% is about the needed, 5 chunks take 400 tokens
 3 paragraphs in a chunk: 33% is about the needed, 5 chunks take 1,200 tokens
10 paragraphs in a chunk: 10% is about the needed, 5 chunks take 4,000 tokens
40 paragraphs in a chunk: 2% is about the needed, 5 chunks take 16,000 tokens
```

- **Small** ones have an exact vector, but there's not enough context to understand or answer.
- **Large** ones have the context, but the vector is blurred, and there's little room for them in the prompt.

A usual start is 200–500 tokens. The right size depends on the documents: for questions and answers it's one pair, for a contract it's a clause, for code it's a function. It's found by measuring, not by arguing.

## Ways of cutting

1. **By length** with an overlap of 10–20%. Simple, works with any text, cuts thoughts in the middle.
2. **Recursively**: first by headings, what's too long by paragraphs, then by sentences, and only in the extreme case by words. This is a good default.
3. **By structure**: a section, a clause of a law, a row of a table, a function in code. The best, if the document has a structure.
4. **By meaning** (*semantic chunking*): begin a new chunk where the vectors of neighbouring sentences differ sharply. It's dearer, and the gain has to be proved: often it's no better than cutting by paragraphs.

Don't cut a table in the middle of a row or code in the middle of a function. If a table is too long, repeat its header in each part.

## Return the context to a chunk

"It takes up to 5 days" on its own is about nothing. The author wrote this under the heading "Returns > Money", and the reader could see it. So:

```python
chunk = {"path": "Returns > Money", "text": "It takes up to 5 days."}
question = {"how", "long", "do", "returns", "take"}
for name, text in {"the bare text": chunk["text"], "with the headings": f"{chunk['path']}: {chunk['text']}"}.items():
    words = set(text.lower().replace(":", " ").replace(".", "").split())
    print(f"{name}: common words {sorted(question & words)}")
```

```text
the bare text: common words []
with the headings: common words ['returns']
```

**Contextual retrieval** goes further: before indexing, a language model writes one or two sentences for each chunk about its place in the document ("This is from the rules of the shop Lampa for 2026, the section about refunds to a card"), and they're added to the text for the search. In the experiments that Anthropic published in 2024, this together with search by words cut the share of failed searches from 5.7% to 2.9%, and with reranking to 1.9%. The price is one cheap request for each chunk, and caching the document makes it cheaper still. There are also embedding models that see the whole document while computing the vectors of its chunks.

## Small to search, large to read

One text doesn't have to serve both purposes. The search uses small chunks, each remembering its **parent**, the section. The model gets the whole section, or the chunk with its neighbours. The vector is exact, and there's enough context.

A similar idea: index not only the text but also the **questions** it answers, or its summary. Several vectors then lead to the same document.

## Practical details

- **A stable identifier**: the source and a number or a hash. Without it you can't update one document or compare results before and after a change.
- **A chunk mustn't be longer** than the embedding model takes. Count tokens with its tokenizer, especially for Ukrainian.
- **Very short ones** ("See above.") only take up places. Join them to neighbours.
- **Change the settings carefully**: another size means a new index and a new measurement. Keep the version of the rules of cutting next to the index.
