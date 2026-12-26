Ask a language model how many days your shop gives for a return, and it'll either admit that it doesn't know or invent something plausible. It has never read your rules. There's also what appeared after its training, and what only certain people may see.

**RAG** (*retrieval-augmented generation*) solves this simply: before answering, the program **finds** suitable passages in your documents and puts them into the prompt. The model answers from them, as at an exam with an open book.

```python
passages = {
    "returns": "A lamp can be returned within 14 days if it's clean.",
    "delivery": "The courier brings the lamp within 3 days.",
}
question = "How many days do I have to return a lamp?"

def common_words(a, b):
    return len(set(a.lower().rstrip("?.").split()) & set(b.lower().rstrip("?.").split()))

best = max(passages, key=lambda name: common_words(question, passages[name]))
print(f"<document id={best!r}>{passages[best]}</document>\nAnswer only from the document. Question: {question}")
```

```text
<document id='returns'>A lamp can be returned within 14 days if it's clean.</document>
Answer only from the document. Question: How many days do I have to return a lamp?
```

That's the whole idea. Everything else in this course is about how to do each step well: how to find a passage when the question uses other words, how to search among millions, how not to show somebody else's documents, how to know that the answer is right.

## Three ways to give a model knowledge

| | The whole text in the prompt | RAG | Fine-tuning |
| --- | --- | --- | --- |
| Suits | a small set of texts | a large or changing one | a style, a format, a narrow skill |
| Fresh data | at once | after updating the index | after new training |
| A link to the source | yes | yes | no |
| Access rights | whole documents | each passage | impossible: what's learned is available to all |
| What can fail | details are lost in a long text | the search misses | facts are remembered inexactly |

These ways are combined: a fine-tuned model may well answer from found passages.

## When RAG isn't needed

**If everything fits into the prompt, put everything there.** Anthropic, describing its experiments in 2024, suggested this for knowledge bases smaller than about 200,000 tokens, which is some 500 pages. The beginning of the prompt is cached, so repeated questions are cheap. And there's no search that could make a mistake.

But count for your case:

```python
def tokens_a_day(questions, prompt, cached_price=0.1):
    """Input tokens in terms of the full price; the cached part is several times cheaper."""
    return round(questions * prompt * cached_price)

for name, size in {"a guide": 20_000, "a knowledge base": 200_000, "all the letters": 5_000_000}.items():
    whole = tokens_a_day(1000, size)
    rag = tokens_a_day(1000, 4000, cached_price=1)
    fits = "" if size <= 1_000_000 else ", but it doesn't fit into the model at all"
    print(f"{name}: everything {whole:,}{fits}; RAG {rag:,}")
```

```text
a guide: everything 2,000,000; RAG 4,000,000
a knowledge base: everything 20,000,000; RAG 4,000,000
all the letters: everything 500,000,000, but it doesn't fit into the model at all; RAG 4,000,000
```

The guide in the prompt is even cheaper than RAG with its uncached passages. With a large base RAG is ahead, and with a really large one there's no choice. Speed changes in the same way, and a model finds the needed detail among four passages more reliably than among a thousand pages.

RAG also isn't the tool when:

- the question is about **numbers over all the data**: "how many orders were there in May?" That's a query to a database, and a model may write it;
- a **live value** is needed: a balance, the state of an order. That's a call of a tool;
- the whole document has to be **summarized or translated**: search for passages only gets in the way.

## What makes a good RAG

People often think that everything depends on the model. In practice most wrong answers are caused by the needed passage **not getting into the prompt**: it was cut badly, it was called by another word, there was an outdated version next to it. So most of this course is about documents and search, and only a part is about prompts.

## The plan of the course

1. Embeddings and chunks: how to turn documents into something that can be searched.
2. Vector databases, search by words, both together, reranking.
3. Context, links to sources, fresh data and access rights.
4. Measuring: without it, every improvement is guesswork.

You need Python and the basics of working with language models, for example from the course LLM Engineering. In the practices there are no real models or databases: you'll write the important parts yourself and see how they work inside.
