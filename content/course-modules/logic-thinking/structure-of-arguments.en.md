## More than an opinion

"We should use PostgreSQL." An opinion. "We should use PostgreSQL, because our data is relational and the team knows it." An argument. The difference is one word, *because*, and everything after it can be checked.

The philosopher Stephen Toulmin described how arguments in real life are built:

| Part | Question | Example |
|---|---|---|
| **claim** | What do you say? | We should add an index on `orders.user_id`. |
| **grounds** | What's it based on? | The query takes 4 s and reads 9 million rows. |
| **warrant** | Why does that support it? | An index lets the database jump to the matching rows. |
| **qualifier** | How sure? | almost certainly |
| **rebuttal** | When doesn't it hold? | unless most rows belong to one user |

Most disagreements come from the **warrant** that nobody has said aloud. Two people see the same 4 seconds. One thinks "too slow for a page", the other "fine for a nightly report".

## Drawing it

Complex arguments are trees. The claim at the top, below it the reasons, below them their evidence.

```text
We should split the import into a separate service
├─ It slows down the shop            ← measured: p95 rises from 200 to 900 ms at 9:00
├─ It needs other machines           ← memory: 12 GB against 1 GB
└─ It's deployed at a different pace ← 3 releases last year against 90
   But: one more thing to operate    ← about 1 day a month (estimate)
```

Two kinds of reasons:

- **Independent** ones each support the claim by themselves. If one falls, the others still stand.
- **Linked** ones work only together: "A holds" *and* "if A, then B". If one falls, all falls.

When you're criticised, it's important to know which kind it was. When you criticise, attack the one that matters.

## Order for readers

In mathematics the conclusion comes last. At work it's the other way round:

1. **the claim**, in one sentence: what I want from you;
2. **the two or three strongest reasons**;
3. **evidence and details** for those who want to know;
4. **the best objection and the answer to it**;
5. **the next step**.

Why only three reasons? A chain is as strong as its links, but a *list* is as strong as its average in the reader's eyes. The weak fifth reason is the one people will discuss.

## Definitions first

"Is this service scalable?" An hour later it turns out that one meant "more users" and the other "more developers". When a discussion goes round in circles, check whether you mean the same by the central word: *done, simple, legacy, fast, secure, urgent*. Agree on a measurable version, and often the disagreement is gone.

Some differences can't be settled with facts: they are about **values** (speed against safety, today against next year). That's fine. But name them, so that the right person can decide, and the measuring stops.

## Kinds of disagreement

| You differ about | What helps |
|---|---|
| facts | measure, look it up |
| words | define |
| predictions | a small experiment, a bet, a look at similar cases |
| values, priorities | the person responsible decides |

The first question in any dispute is: *which of the four is it?*

## Conceding

A good argument states its limits: "This holds as long as we have fewer than 100 writes per second." It sounds weaker and is stronger, because it can't be refuted by an exception that you've named yourself.

And decide beforehand: **what would change my mind?** If nothing would, it isn't a discussion but an announcement. If you can name it, tell the others. It gives the conversation a direction.

## Summary

- Claim, grounds, warrant; say the warrant aloud.
- Conclusion first, three reasons, the best objection.
- Is the dispute about facts, words, predictions or values?
- Name your limits, and what would change your mind.
