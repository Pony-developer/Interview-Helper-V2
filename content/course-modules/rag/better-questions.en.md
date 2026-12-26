Users don't write queries for a search engine. They write "and what about the second one?", "doesn't work!!!" and half a page about how the lamp was a present from their aunt. The question can be prepared before the search.

## Taking the conversation into account

In a chat the third question rarely makes sense on its own. "And the warranty?" has a vector near everything about warranties, but not near the lamp Aurora that was spoken about. So first a small, quick model rewrites the question:

```python
history = [("user", "Do you have the lamp Aurora?"), ("assistant", "Yes, there are 3 left.")]
question = "And the warranty?"
prompt = "Rewrite the last question so that it's clear without the conversation. Don't answer it.\n"
prompt += "\n".join(f"{role}: {text}" for role, text in history) + f"\nLast question: {question}"
print(prompt)
# the model answers: How long is the warranty on the lamp Aurora?
```

```text
Rewrite the last question so that it's clear without the conversation. Don't answer it.
user: Do you have the lamp Aurora?
assistant: Yes, there are 3 left.
Last question: And the warranty?
```

This is the most useful of all the transformations, and in a chat it's almost obligatory. Three precautions:

- **the search** gets the rewritten question, but **the model that answers** also sees the original and the conversation;
- check that numbers and codes haven't been lost while rewriting: a model likes to "improve" `E-4071`;
- if the rewriting failed, use a simple substitute: the previous question plus this one.

## Several questions instead of one

**Multi-query.** The model offers 3 wordings, each is searched for, and the lists are merged with RRF. This helps when the words of users are far from the words of the documents.

**Decomposition.** "Which has the longer warranty, Aurora or Luna?" becomes two questions, one for each lamp. One search for a comparison often brings only one half.

**Step back.** For "why does Aurora flicker after changing the bulb?" a more general one is added: "why do lamps flicker?" The documents often have a general rule and not your particular case.

**HyDE** (*hypothetical document embeddings*). The model writes an imaginary answer, and the search is by its embedding: an answer is more like a document than a question is. The invention itself is thrown away.

```python
def overlap(a, b):
    a, b = set(a.lower().split()), set(b.lower().split())
    return len(a & b) / len(b)

document = "refund of money to a card takes up to 5 working days"
question = "when will i finally see my cash"
imaginary = "a refund to your card usually takes up to 7 working days"
print(f"the question: {overlap(question, document):.0%} of the words, the imaginary answer: {overlap(imaginary, document):.0%}")
```

```text
the question: 0% of the words, the imaginary answer: 73%
```

The imaginary answer was wrong ("7 days") but still led to the right document.

## Where to search at all

Not every message needs a search:

- "Thank you!": just reply;
- "Where's my order 100234?": a call to the system of orders, not documents;
- "How many lamps did we sell in May?": a query to a database;
- "How do I return a lamp?": this is for the documents.

Such a choice is called **routing**. Simple rules (there's an order number) cover a good half of the cases, and the rest is decided by a small model or by the main one: give it the search as a tool, and it decides itself when to call it and with which words. That's already a step to agents, and we'll talk about it at the end of the course.

The model can also extract **filters**: from "what changed in the rules this year?" get the query "changes in the rules" and the condition `updated_at >= 2026-01-01`. Let the model choose only from the fields you allow, and never let it set the filter on rights.

## Don't do everything at once

Each technique is one more request to a model: hundreds of milliseconds and money. Begin with rewriting in a chat. Look at the questions where the search failed, and only for them choose a remedy. And remember that good headings and hybrid search often remove the need for clever queries.
