The search has found what's needed. It remains to check whether the assistant has answered well. It's harder: one right answer may be written in a hundred ways, so comparing strings won't do.

## Three questions about each answer

| | What is compared | What it catches |
| --- | --- | --- |
| **Faithfulness** | the answer with the context | inventions of the model |
| **Correctness** | the answer with the reference | errors for whatever reason |
| **Relevance** | the answer with the question | "water", an answer about something else |

An answer may be faithful but wrong (the passages were outdated), or right but unfaithful (the model knew it anyway). In the second case you were lucky, and next time you may not be.

Refusals are counted separately:

```python
results = [  # (is there an answer in the documents, did the assistant answer)
    *[(True, True)] * 70, *[(True, False)] * 10, *[(False, False)] * 12, *[(False, True)] * 8,
]
needless = sum(there and not answered for there, answered in results) / sum(there for there, _ in results)
invented = sum(answered and not there for there, answered in results) / sum(not there for there, _ in results)
print(f"refused although there was an answer: {needless:.0%}")
print(f"answered although there wasn't one:   {invented:.0%}")
```

```text
refused although there was an answer: 12%
answered although there wasn't one:   40%
```

These two numbers pull against each other: a strict prompt reduces inventions and increases needless refusals. Which is worse is decided not by a developer but by the task: for a shop a refusal is an annoyance, for a medical guide an invention is a disaster.

## Divide the answer into statements

"Is this a good answer from 1 to 10?" gives unstable grades. It's better to divide the answer into separate statements and ask about each one a simple question: **does this follow from the text? yes or no**. Then:

- faithfulness is the share of confirmed statements;
- completeness is the share of the required facts from the reference that are in the answer.

So for each question in the golden set, write down not a model answer but a **list of facts** without which the answer isn't right: "14 days", "the lamp is clean". They're quicker to write and easier to check.

## A model as a judge

Who will check hundreds of statements? Usually another language model. It's fast and cheap, but it's also mistaken, so:

1. give clear criteria and a few examples, including doubtful ones;
2. ask for a yes or no and a short explanation **before** the verdict;
3. don't tell it which version is new, and when comparing two answers, swap their places;
4. **check the judge itself**: grade 50–100 answers by hand and compare. The overall agreement isn't enough: if 90% of the answers are good, a judge that always says "good" agrees with people in 90% of cases and is useless. Look at what share of the **bad** ones it caught.

What can be checked by ordinary code, check by code: does the source exist, do the numbers match, is there a reference, how long is the answer.

## Analysis of errors

The most useful hour of the week: take 30 unsuccessful answers, read them together with their traces and write down the cause of each in a word or two. Then count them.

Almost always two or three causes give most of the failures, and usually not those you were thinking about. This tells you what to work on, while an average number only tells you whether it's time to worry.

## After the release

Users don't ask what's in your golden set. So:

- collect "useful / not useful", clicks on the sources, repeated questions, passing to an operator;
- check a random sample of real answers with the judge every day;
- add each interesting failure to the golden set, and then it won't be repeated unnoticed;
- keep an eye on the time and price of an answer: quality isn't the only thing that can get worse.
