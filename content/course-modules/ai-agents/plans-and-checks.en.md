An agent that sets to work at once often does the wrong thing quickly. A plan at the beginning and a check at the end cost a few requests and prevent most such failures.

## Do you need a plan

For three steps you don't: a modern model plans in its reasoning before each step. A plan as a separate document is needed when:

- the work is long, and the goal can be lost along the way;
- a person has to agree before something is changed;
- parts can be done at the same time;
- it's dear to go back: the hall is paid for, and then it turns out that it's too small.

## Three forms of a plan

**A list of tasks.** The agent keeps a list through a tool and marks what's done. The list is repeated in the last messages, so the goal is always "in front of the eyes". It's the simplest form and suits most agents.

**First a plan, then work.** The agent studies everything in the mode "only read", writes a plan, a person corrects and confirms it, and only then do the tools that change something appear. It's a good default for dear tasks: correcting a line in a plan is cheaper than redoing the work.

**A plan as data.** Steps with names, tools and dependencies, which your code carries out:

```python
plan = {"hall": [], "date": [], "band": ["date"], "tickets": ["hall", "date"], "poster": ["band", "hall"]}

done, wave = set(), 1
while len(done) < len(plan):
    ready = sorted(step for step, needs in plan.items() if step not in done and set(needs) <= done)
    print(f"wave {wave}: {', '.join(ready)}")
    done |= set(ready)
    wave += 1
```

```text
wave 1: date, hall
wave 2: band, tickets
wave 3: poster
```

What's ready at the same time can be done in parallel. Such a plan can be **checked before launch**: are there any circles, does each step rely on something that exists, are all the tools known? But it's also more rigid: use it where the kinds of steps are known.

## A plan will change

The band has fallen ill, the hall is taken. A plan isn't a contract but a forecast, so foresee in advance:

1. **what a failure is**, and how many times to repeat a step;
2. **replanning**: show the model what's done, what failed and why, and ask for a plan only for the **remainder**. What's done isn't redone;
3. **a limit**: after two or three replannings call a person. If the plan falls apart again and again, the problem isn't in the plan.

## A check of one's own work

A model that's asked "are you sure?" gets worried and may correct what was right. Useful checks look different:

- **A fact from the world.** Launch the tests, open the page, add up the column, ask the calendar whether the event exists. Nothing compares with this.
- **A list of requirements.** Go through the task point by point, and for each point show where in the result it's fulfilled.
- **Fresh eyes.** A separate request with a clean context: it gets the task and the result but not the reasoning of the author. The author already believes in their decision, and a stranger doesn't.

Give the checking model exact questions ("is there an address in each of the letters?"), and ask for a quote as proof. For "find mistakes" it'll always find something.

Tell the agent *how* its work will be checked at the very beginning. "The work is finished when `check_budget` returns ok" gives an exact goal, and the agent will call this check itself.

## What's learned from a failure

After an unsuccessful attempt it's useful to ask: "What went wrong, and what would you do differently?", and put the answer into the context of the next attempt. This is called *reflection*. It works if there's a **clear signal** of a failure: a failed test, a refused payment. Without it the model will invent a reason, and it'll sound just as convincing.
