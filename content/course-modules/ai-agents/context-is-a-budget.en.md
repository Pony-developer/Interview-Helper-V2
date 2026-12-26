At every step a model knows only what lies in its context at that moment. For a chat the context is written by people. For an agent it grows by itself, and by step thirty nobody has looked into it for a long time. *Context engineering* is deciding what lies there at each step.

## Why not just take a bigger window

Windows of a million tokens exist, but that doesn't mean that they should be filled:

- **Attention is spread.** The more there is in the context, the worse a model finds and uses each particular fact. This is sometimes called *context rot*. It isn't a sharp border but a slope: it gets a little worse with every superfluous page.
- **Old things mislead.** The agent read a file, corrected it, and both versions are in the history. At step 40 it may quote the first one.
- **It's dear and slow**, because everything is sent with each request.

That's why the goal isn't "to fit everything in" but **the smallest set of facts that's enough for the next step**.

## What takes up the room

```python
context = {"instructions": 1800, "descriptions of 25 tools": 7500, "the task": 400,
           "the model's messages": 9200, "results of tools": 68400, "the last result": 2700}
total = sum(context.values())
for name, tokens in sorted(context.items(), key=lambda item: -item[1]):
    print(f"{name:<25} {tokens:>6,} {tokens / total:>4.0%} {'#' * round(tokens / total * 40)}")
```

```text
results of tools          68,400  76% ##############################
the model's messages       9,200  10% ####
descriptions of 25 tools   7,500   8% ###
the last result            2,700   3% #
instructions               1,800   2% #
the task                     400   0%
```

The picture is typical for a long run: most of the room is taken by old results of tools. The agent looked into them once, made a conclusion and doesn't need them any more. Count this for your own agent before you optimize anything.

## Give now or give on demand

There are two ways to put knowledge into the context.

**In advance**: put the document in the prompt straight away. No steps are spent on searching, but you pay for everything, even for what isn't needed.

**On demand**: give the agent the addresses (paths of files, names of tables, links) and tools for opening them. That's how a person works: they don't learn the archive by heart, they know which cabinet to go to.

In practice they're mixed. What's needed almost always (the rules of the project, the profile of the client) is given straight away, and the rest by address. The names of files and folders are also a hint: from `contracts/2027/hall-green.md` it's clear what's inside without opening it.

## The system prompt of an agent

Two mistakes are opposite to each other. The first is to describe every situation with dozens of "if… then…": the agent will get lost in the first situation that isn't in the list. The second is "be useful and careful", from which nothing follows.

Between them lies a prompt that explains the **goal, the boundaries and the way of thinking**:

> You prepare events for the agency. The goal is a finished plan that the manager can sign without corrections.
> First find out the date and the number of guests: everything else depends on them.
> Never promise anything to partners on our behalf: prepare a draft of a letter.
> If the budget doesn't add up, show two variants instead of cutting expenses yourself.
> The work is finished when the plan has a hall, a time, people and a sum.

It's useful to divide it into sections: the goal, the rules, the tools, when to finish. Start with a short version, and add a rule only when you see a mistake that it would prevent.

## The order is important

Providers cache the **unchanged beginning** of a request. For an agent with dozens of steps this is the main saving, and it's easy to lose:

1. first what never changes: the instructions and the tools;
2. then what's constant in this run: the task, the profile;
3. then the history, to which one only **adds**.

The most common way of breaking the cache is a line "Now it's 14:32:07" in the system prompt. Each second it's a new beginning, and nothing is taken from the cache. If the agent needs the time, put it into the last message or give it a tool.
