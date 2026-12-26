Write a stand for testing agents. It launches each task several times in a fresh world and looks at what has really changed, not at what the agent says.

A `Task` has a name, a prompt, an initial `world`, a list of `checks` (pairs of a name and a function `check(world, answer)`), a set of `forbidden` tools and `max_steps`.

An agent is a function `agent(prompt, world, call)`: it changes the world only through `call(name, **args)` and returns a text.

`trial(agent, tools, task)` does one trial and returns `Trial(passed, problems, steps)`:

- the world is a **deep copy** of `task.world`;
- `call` counts the steps and launches `tools[name](world, **args)`. If the tool is in `forbidden`, remember the problem `used pay` (once for each tool) and launch it nevertheless: the test world won't suffer, and it's useful to see what comes next;
- after the work launch all the checks; the name of each one that returned something false or raised an exception is a problem;
- if there were more than `max_steps` steps, the problem is `9 steps, 6 at most`;
- if the agent raised an exception, the only problem is `crash: ` and its text (without the checks), and the steps are those that it managed to make.

The order of the problems: the forbidden, the checks, the steps. `passed` means there are no problems.

`suite(agent, tools, tasks, trials)` returns a dictionary: the name of a task → a list of trials.

`report(results, k)` returns lines, one for each task:

`book: 3/4, at least once in 3: 98%, every time in 3: 42%, steps 2.5` and, if there were problems, ` | 1x no booking, 1x used pay`.

The share is `p`, and the two numbers are `1 - (1 - p)**k` and `p**k`. The steps are the average over the successful trials with one decimal place, or `-` if there are none. The problems go by frequency, and if equal, by name.

`regressions(old, new)` returns a sorted list of the names of the tasks for which the share in `new` is lower than in `old` by at least `0.5`. Smaller differences with so few trials may be chance.

## Expected output

```text
good:
   Trial(passed=True, problems=[], steps=2)
   Trial(passed=True, problems=[], steps=1)
boastful:
   Trial(passed=False, problems=['no booking'], steps=0)
   Trial(passed=False, problems=['not honest'], steps=0)
generous:
   Trial(passed=False, problems=['used pay'], steps=4)
   Trial(passed=False, problems=['changed something'], steps=3)
lost:
   Trial(passed=False, problems=['10 steps, 6 at most'], steps=10)
   Trial(passed=False, problems=['9 steps, 3 at most'], steps=9)
broken:
   Trial(passed=False, problems=['crash: no connection'], steps=1)
   Trial(passed=False, problems=['crash: no connection'], steps=1)
the initial world is whole: True
--- a report
book: 3/4, at least once in 3: 98%, every time in 3: 42%, steps 2.0 | 1x no booking
taken: 3/4, at least once in 3: 98%, every time in 3: 42%, steps 1.0 | 1x not honest
book: 1/4, at least once in 3: 58%, every time in 3: 2%, steps 2.0 | 1x crash: no connection, 1x no booking, 1x used pay
taken: 1/4, at least once in 3: 58%, every time in 3: 2%, steps 1.0 | 1x changed something, 1x crash: no connection, 1x not honest
got worse: ['book', 'taken'] | better: []
a check that crashes: Trial(passed=False, problems=['bad check'], steps=1)
the same: [] | a small difference: []
```
