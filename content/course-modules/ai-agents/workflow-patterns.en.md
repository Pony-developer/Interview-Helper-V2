Most tasks that people bring to agents are solved by a workflow. There are five patterns, and they can be put into one another like bricks.

## Chain

The output of one step is the input of the next: an outline → a check of the outline → the text → the translation. Between the steps stand **gates**: ordinary code that checks the intermediate result and doesn't let a bad one go further. You know chains from the LLM Engineering course.

It fits when a task always divides into the same steps.

## Routing

The first step determines the kind of the input, and then a separate branch with its own prompt, tools and model does the work. Then improving the answers to complaints doesn't spoil the answers about prices.

Three details decide whether it works:

- there's always a branch **"something else"**, which leads to a person. Without it the model will push a strange letter into the nearest category;
- the kinds don't overlap: if two people sort the same letters differently, so will the model;
- sorting is measured separately, since a mistake here spoils everything after it.

## Parallel work

It comes in two forms. **By parts**: independent subtasks go at the same time. **By votes**: the same task is done several times, and the results are compared.

```python
import asyncio
from collections import Counter

CONTRACT = "Rent of the hall: 40000 UAH. Prepayment 50%. Cancellation: no refund."
ANSWERS = {"dates": "no date of the event", "money": "ok", "risks": "no refund if we cancel"}

async def ask(part, text):
    await asyncio.sleep(0.01)                     # a request to a model
    return ANSWERS[part]

async def main():
    parts = list(ANSWERS)
    found = await asyncio.gather(*(ask(part, CONTRACT) for part in parts))
    print({part: text for part, text in zip(parts, found) if text != "ok"})

asyncio.run(main())
votes = ["spam", "spam", "fine"]
print(Counter(votes).most_common(1)[0], "| flagged if anybody is against:", "spam" in votes)
```

```text
{'dates': 'no date of the event', 'risks': 'no refund if we cancel'}
('spam', 2) | flagged if anybody is against: True
```

The rule for counting votes depends on the price of a mistake: a majority is good for sorting, and for safety it's better when one alarm is enough.

## Orchestrator and workers

A model divides the task into subtasks itself, gives them to other calls and joins the results. It differs from parallel work by parts in that the parts **aren't known in advance**: for one question three searches are enough, another one needs ten.

```python
plan = ask_json("Divide the task into independent subtasks", task)        # as many as are needed
results = [ask("Do only this subtask", subtask) for subtask in plan]
report = ask("Join the results into one answer", task, results)
```

This is already halfway to agents: the model decides *what* to do, but the code still decides that there will be exactly three stages.

## Generator and critic

One call writes, another one judges and explains what's wrong, and the first one corrects. And so on, until it's good enough or the attempts run out. It fits if two conditions are met:

1. there's a **clear criterion**, by which you yourself could say what's wrong;
2. a remark really makes the result better: try it by hand once.

If the check can be written in code (the length, the format, whether the tests pass), it's better than any critic: cheaper, faster and always the same. A critic with a vague task "is this text good?" will find something to correct in any text, and each round costs money.

## How to choose

| Question | Pattern |
|---|---|
| Are the steps always the same? | chain |
| Are there several kinds of input with different processing? | routing |
| Are the parts independent and known? | parallel work |
| Are the parts known only after looking at the task? | orchestrator and workers |
| Is there a clear criterion, and do remarks help? | generator and critic |
| Is even the number and order of the steps unknown? | an agent |

## Don't start with a framework

All these patterns are ordinary functions with `if`, `for` and `gather`. Write the first version directly on the API of the provider: you'll see each request, and it's easy to debug. A framework is useful later, when you know exactly what it saves you from, and we'll return to this at the end of the course.
