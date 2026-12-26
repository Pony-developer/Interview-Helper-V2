"Imagine: on Monday the users began to complain. What will you do?" Such questions have no single right answer. They look at the **order** of your thoughts.

## A frame for any situation

1. **Clarify**: what exactly is bad, for whom, since when, how do we know?
2. **Measure**: is it true? What has changed in numbers?
3. **Narrow down**: which part of the system, which group of requests?
4. **Protect the users now**: roll back, turn off, warn.
5. **Correct the cause**, one change at a time, with a check.
6. **Make it impossible to repeat**: a new case in the set, a new alert.

Weak candidates begin with step 5: "I'd change the prompt".

## "The quality fell from 86% to 78%, though nobody changed anything"

First hypotheses, from the cheap to the expensive: the provider has updated the model; a different kind of question has begun to come; the documents have changed; the judge has changed, not the assistant. See what one table does with the second one:

```python
before = {"delivery": (800, 0.90), "refunds": (200, 0.70)}      # how many questions, the share of good answers
after = {"delivery": (400, 0.90), "refunds": (600, 0.70)}

def quality(groups):
    return sum(n * good for n, good in groups.values()) / sum(n for n, _ in groups.values())

print(f"in general: {quality(before):.2f} -> {quality(after):.2f}")
for name in before:
    print(f"{name}: {before[name][1]:.2f} -> {after[name][1]:.2f}")
```

```text
in general: 0.86 -> 0.78
delivery: 0.90 -> 0.90
refunds: 0.70 -> 0.70
```

The assistant works just as before in each group. It's just that there are more difficult questions now. Correcting the prompt "because of the fall" would be a waste of time; but it's worth improving refunds. You'll write a program that separates one from the other in the practice.

## "The bill has doubled"

Break it down: requests × tokens per request × the price. More requests is perhaps a success. More tokens means a long history, more chunks, an agent going round in circles. A price means a different model or a cache that has stopped working (for example, someone inserted the time at the beginning of the prompt). Then name the levers in order: the cache, a shorter context, a cheaper model for simple requests, batch processing at night, a limit per user.

## "Answers take 12 seconds"

"Where are they spent?" A trace shows it: the search, the model, a tool. Then: streaming (it doesn't speed it up, but people see the beginning), steps in parallel, a shorter answer, a smaller model for intermediate steps, a cache.

## "The director wants 100% accuracy"

Don't promise it, and don't refuse. "It won't be 100%, and neither is it with people. Let's see what a mistake costs. For refunds up to 500 hryvnias we decide automatically, for bigger ones a person confirms. Now we have 94% on 300 cases. I'll show which 6% are wrong." The conversation turns from a dream to a decision.

## "The model does what's written in the client's letter"

It's an injection. At once: take away its right to act without confirmation. Then: separate data from instructions, check the calls of tools with code, add such letters to the set of cases. And be honest: this lowers the risk and doesn't remove it.

## A useful habit

For each project of yours, write down one real story of this kind: what broke, how you found out, what you changed, what it's like now. These stories are remembered better than any definitions.
