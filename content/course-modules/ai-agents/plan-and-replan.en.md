The model writes a plan as data, and your code checks it, carries it out and asks for a new one when life interferes.

A step is a dictionary: `{"name": "band", "tool": "book", "needs": ["date"]}`.

`problems(plan, tools, done=())` checks a plan before launch and returns a list of texts, in this order:

- for each step, in order: `band: the name is repeated` (it's already been in this plan or is in `done`), `band: no tool fly`, `band: needs dates, but there's no such step` (for each missing one; a step from `done` is there);
- if these problems weren't found and there's a circle in the plan: `a circle: a, b` (the names of the steps that can never begin, in alphabetical order).

`execute(goal, make_plan, tools, attempts=2, replans=2)`:

- `make_plan(goal, done, failure)` returns a plan. The first time `done` is an empty dictionary and `failure` is `None`;
- if a plan has problems, it counts as a failure: `failure` is `bad plan: ` and the problems joined by `; `. Ask for another plan;
- carry out the steps: each time take the **first** one in the plan that isn't done and has everything it needs. `tools[step["tool"]](step["name"], inputs)` returns a result, where `inputs` is a dictionary of the results of the steps in `needs`. Write it into `done`;
- if a step raised an exception, repeat it up to `attempts` times in all. If that didn't help, `failure` is `band: <text of the last error>`, and ask for a new plan for the remainder. **What's done stays done**;
- `make_plan` may be called again no more than `replans` times. After that return `("for a person", done, failure)`;
- everything is done: `("done", done, None)`.

Give `make_plan` a copy of `done`, so that it can't spoil it.

## Expected output

```text
[]
['a: no tool fly', "a: needs b, but there's no such step", 'a: the name is repeated', "a: needs x, but there's no such step", "a: needs y, but there's no such step"]
['a circle: a, b, c']
[] ['hall: the name is repeated']
--- all is well
done | None
   done: {'date': 'ask()', 'hall': 'book(date=ask())', 'band': 'book(date=ask())', 'poster': 'ask(band=book(date=ask()), hall=book(date=ask()))'}
   calls: ['date', 'hall', 'band', 'poster']
--- it helped to repeat
done | None
   done: {'date': 'ask()', 'hall': 'book(date=ask())', 'band': 'book(date=ask())', 'poster': 'ask(band=book(date=ask()), hall=book(date=ask()))'}
   calls: ['date', 'hall', 'hall', 'band', 'poster']
--- the band is ill
done | None
   done: {'date': 'ask()', 'hall': 'book(date=ask())', 'dj': 'book(date=ask())', 'poster': 'ask(dj=book(date=ask()), hall=book(date=ask()))'}
   calls: ['date', 'hall', 'band', 'band', 'dj', 'poster']
   a new plan was asked for: (['date', 'hall'], 'band: attempt 2: nobody answers')
--- a bad plan
done | None
   done: {'hall': 'book()'}
   calls: ['hall']
   a new plan was asked for: ([], 'bad plan: hall: no tool fly')
--- nothing helps
for a person | hall: attempt 6: nobody answers
   done: {'date': 'ask()'}
   calls: ['date', 'hall', 'hall', 'hall', 'hall', 'hall', 'hall']
   a new plan was asked for: (['date'], 'hall: attempt 2: nobody answers')
   a new plan was asked for: (['date'], 'hall: attempt 4: nobody answers')
```
