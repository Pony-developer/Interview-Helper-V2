You changed a line in the prompt, tried two tasks, and it seemed to be better. A week later it turned out that a third kind of task had stopped working. To avoid this, an agent needs a set of tasks that's launched after each change.

## The words that are used

- **A task**: what to do, the initial state of the world and the condition of success.
- **A trial**: one launch of the agent on a task. There should be several, because every time the agent may take a different path.
- **A grader**: a check that says whether the result is good. A task may have several of them.
- **A trajectory** (or trace): everything the agent did on the way.
- **An outcome**: the state of the world after the work.

## Check the outcome, not the words

"The hall is booked!" is what the agent says. Is there a record in the calendar? That's the outcome. The two often differ, and the user cares about the second.

That's why the tools in tests work with a **test world**: a small database that's created anew for each trial. After the run a check looks into it: exactly one booking, on the right date, and the other records untouched.

And don't demand a certain **path**. If the check says "first `free_halls`, then `book_hall`", then an agent that found a shorter way will fail for no reason. Only two things on the path are worth checking: what's **forbidden** (paid without asking) and what's **too expensive** (40 steps where 6 are enough).

| Grader | Good for | Weakness |
|---|---|---|
| Code | the state of the database, files, tests, numbers | doesn't understand meaning |
| A model with clear criteria | the tone of a letter, completeness of a report | makes mistakes itself, needs checking |
| A person | calibrating the model, disputed cases | slow and expensive |

You already know from the RAG course how to check a model that grades others.

## Once or every time

The agent copes with a task in 75% of trials. Is that a lot?

```python
p = 0.75
for k in (1, 3, 5, 10):
    print(f"k = {k:>2}: at least once {1 - (1 - p) ** k:>6.1%} | every time {p ** k:>6.1%}")
```

```text
k =  1: at least once  75.0% | every time  75.0%
k =  3: at least once  98.4% | every time  42.2%
k =  5: at least once  99.9% | every time  23.7%
k = 10: at least once 100.0% | every time   5.6%
```

- **pass@k**: will at least one of k attempts be successful? It matters when a person chooses the best of several variants.
- **pass^k**: will **all** k be successful? It matters when clients use the agent every day.

The same agent is almost perfect by the first measure and almost useless by the second. Choose honestly the one that corresponds to your product.

## Where to get tasks

1. **From real failures.** Every complaint is a ready task. 20–50 of them are enough to begin with.
2. **From what you check by hand** before each release.
3. **Opposite cases.** If there's a task "ask before a large payment", there has to be "don't ask about a small one" as well. Otherwise an agent that always asks will look ideal.
4. **Attacks**: a letter with a hidden instruction, a request for other people's data.
5. **The impossible**: the hall is taken on all dates. The right outcome is an honest "it can't be done".

A good task is one for which two people would independently give the same verdict. If an agent fails a task in all trials, suspect the task first: maybe the condition is unclear or the check is too strict.

## What to look at besides success

- the number of steps, tokens, time and price for one **successful** task;
- how many times it asked a person;
- which tools ended with errors;
- the worst cases, not only the average.

## Two sets

**Regression tasks**: what already works. Almost 100% has to pass, and any failure is an alarm. **Growth tasks**: what doesn't work yet. 30% there is normal, and they show whether you're moving ahead. When a growth task begins to pass steadily, it moves to the first set.

A difference between versions of two or three tasks may be a coincidence. Look at each task separately: which ones **got worse**, and always read several trajectories. The number says *how much*, and only the text says *why*.
