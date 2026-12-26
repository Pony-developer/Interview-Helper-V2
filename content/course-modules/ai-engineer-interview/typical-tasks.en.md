AI engineers are rarely asked to invert a tree on a board. More often it's an ordinary task on data: a log, texts, intervals, scores. But the same few techniques are hidden behind them.

## The signs of a technique

| If the task says | Think of | An example from our field |
|---|---|---|
| "how many times", "is there already" | a dictionary, a set | repeated questions |
| "the k greatest", "the most frequent" | sorting, a heap | the best chunks from a search |
| "a continuous piece", "over the last minute" | a sliding window, two pointers | a limit of requests |
| "they overlap", "merge" | sort by the beginning | sources in a text |
| "it depends on", "in which order" | a graph, a topological sort | the steps of a plan |
| "the least number of changes" | dynamic programming | comparing texts, WER |
| "sorted", "find the boundary" | binary search | choosing a threshold |
| "in parts", "it doesn't fit into memory" | a generator, processing by batches | reading a large file |

At an interview it's enough to recognize the sign and say so: "The pieces overlap, so I'll sort them by the beginning, and then one pass is enough."

## Three that are worth writing from memory

```python
import heapq
from graphlib import TopologicalSorter

def top(scores, k):
    """The k best: O(n log k)."""
    return heapq.nlargest(k, scores, key=scores.get)

def distance(a, b):
    """How many insertions, deletions and replacements turn one into the other: O(len(a) * len(b))."""
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        previous, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            previous, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, previous + (x != y))
    return row[-1]

said, heard = "send the order to kyiv".split(), "send an order to the kyiv".split()
print("top:", top({"menu": 0.4, "refund": 0.9, "delivery": 0.7}, 2))
print("word error rate:", distance(said, heard) / len(said))
print("order:", list(TopologicalSorter({"answer": {"search", "client"}, "search": {"question"}, "client": {"question"}}).static_order()))
```

```text
top: ['refund', 'delivery']
word error rate: 0.4
order: ['question', 'search', 'client', 'answer']
```

The second function is the edit distance. It's applied to letters (typos) and to words (the **word error rate** of speech recognition). Notice that only one row of the table is stored: such a remark about memory is always heard with pleasure.

## Tasks close to work

Lately you're more and more often given something like this:

- "Here's a file with answers of a model, some of them broken. Read it and give a summary."
- "Write a function that calls the model with retries." The model here is a function that sometimes fails.
- "Here's a slow search over embeddings. Speed it up." They expect NumPy instead of loops.
- "Implement softmax, attention, k-means, a metric." On paper or in NumPy, with the shapes of the arrays.
- "Make the simplest agent with two tools."

In them the algorithm is simple, and attention is on something else: broken lines, empty input, limits, names, a test. Ask: "How many are there? Can they be broken? What should be done with the broken ones?"

## How to train

Two tasks a day for three weeks are enough: 15 minutes yourself, then look at the solution, and **the next day write it from memory**. Fifty tasks understood are better than three hundred looked through. And always aloud: at the interview you'll have to write and speak at the same time, and this is what's the most unusual.
