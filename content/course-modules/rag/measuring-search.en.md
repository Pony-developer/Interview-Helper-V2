"It seems to have got better" is how most changes to RAG are assessed. Somebody asks three questions, likes the answers, and the change goes to production. A week later it turns out that other questions have broken. To avoid this, you need a set of questions with known answers and a few numbers.

## The golden set

Each entry is a question and the chunks (or documents) that answer it. Better still, with grades: 2 means "exactly what's needed", 1 "useful".

- **Where from.** Real questions: letters to support, chats, the search log. If there's nothing yet, ask colleagues who talk to customers. A model can generate questions from the chunks, but they come out too easy: they repeat the words of the document. Ask it to write as a customer who hasn't seen the text, and check by hand.
- **How many.** 30–50 is enough to begin, 200 or more to notice small changes.
- **Of what kinds.** Codes and names, everyday language, questions about two documents at once, and **those without an answer**. Mark the kind of each: an average hides a complete failure in one group.
- **Mark by documents or quotes, not by numbers of chunks**: after another way of cutting, the numbers will change and the marks will be lost.
- Hide part of the questions and don't look at them while tuning.

## The metrics

```python
import math

found = ["x", "refund", "y", "cards", "z"]
relevant = {"refund": 2, "cards": 1, "rules": 1}

recall = len(set(found) & set(relevant)) / len(relevant)
precision = len(set(found) & set(relevant)) / len(found)
rr = next(1 / place for place, id in enumerate(found, 1) if id in relevant)
gain = sum(relevant.get(id, 0) / math.log2(place + 1) for place, id in enumerate(found, 1))
best = sum(grade / math.log2(place + 1) for place, grade in enumerate(sorted(relevant.values(), reverse=True), 1))
print(f"recall@5 {recall:.2f}, precision@5 {precision:.2f}, reciprocal rank {rr:.2f}, nDCG@5 {gain / best:.2f}")
```

```text
recall@5 0.67, precision@5 0.40, reciprocal rank 0.50, nDCG@5 0.54
```

| Metric | The question | When it's the main one |
| --- | --- | --- |
| recall@k | what share of the needed is among the first k? | always: what isn't found can't be answered |
| precision@k | what share of the first k is needed? | when superfluous passages get in the way |
| MRR | how high is the first needed one? | one right document |
| nDCG@k | how good is the whole order, with grades? | comparing rerankers |

For RAG begin with **recall at the k that you put into the prompt**. Measure it at two points: after the search (say, at 50) and after reranking (at 5). If it's 95% at 50 and 60% at 5, improve the order. If it's 60% already at 50, improve the search itself.

## Compare question by question

The averages 0.81 and 0.84 say little. Look at **which** questions got better and which got worse. If the new version is better in 15 and worse in 4, that's hardly chance. If it's 5 against 3, it may well be.

And read the worsened ones with your eyes. Often one glance explains more than any number: "aha, all of these are codes".

## One change at a time

1. Measure what you have now.
2. Look at the failures, and guess the main cause.
3. Change one thing.
4. Measure again on the same questions.
5. Leave it if there's a gain and it's worth its price in milliseconds and money. Otherwise put it back.

Write down the results together with the settings: the size of the chunks, the model, k, the date. In a month you won't remember why it's exactly 400 tokens.

Such a check of the search is cheap: no language model is called, and it runs in seconds. So run it at every change, like ordinary tests, and don't let the recall fall unnoticed.
