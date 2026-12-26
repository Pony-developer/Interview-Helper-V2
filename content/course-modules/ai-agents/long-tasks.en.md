Preparing a festival takes hundreds of steps. That won't fit into any window, and if it did, it would work badly. There are four techniques, and they're used from the simplest to the most complicated.

## 1. Throw out old results

The cheapest one. The content of old results of tools is replaced with a mark: `[cleared: read("plan.md"); call again if needed]`. The call itself stays, so the agent remembers *what* it looked at, and can look again.

- The last few results are left whole: the agent is working with them right now.
- What can't be received again isn't cleared: an answer of a person, a one-time code, the results of a paid search.
- It's cleared **rarely but in big portions**. Each change in the middle of the history throws away the cache of everything after it.

Some providers can do this on their side: in Claude's API it's called *context editing*.

## 2. Compact the history

When there's nothing left to throw out, the old part of the history is replaced with a summary. You already did this for a chat. For an agent the summary answers different questions:

- what the goal is and what the user's requirements were, **word for word**;
- what's done, and in which files or records;
- what has been decided and why, what was tried and didn't help;
- which files are being worked on right now;
- the next step.

Check a prompt for a summary on real long runs. First make sure that nothing important gets lost, and only then make it shorter: a detail that seemed trivial at step 20 may turn out to be decisive at step 200.

## 3. Take notes

A summary is written when the room runs out. Notes are kept **all the time**: the agent has a file where it writes the plan, decisions and findings, and it reads it when it needs to remember. Notes survive any compaction, a restart and even a change of the model.

```text
# Festival, 7 May
[x] The hall: the Green one, contract signed
[ ] Music: the band "Sunday" asks for 9000, the budget is 8000. Wrote to them on Monday, no answer
[ ] Food: not started
Decided: no open fire (the owner of the hall forbids it)
```

The most valuable things here are **what's blocked and why** and **what's been decided**. Without them a new context will begin offering candles again.

## 4. Send somebody else

A side question ("which of 14 caterers can cook without gluten?") requires reading fifty pages, and the answer to it is one line. Give it to a **sub-agent**: a separate run with its own empty context. It reads all fifty pages and returns a paragraph. The main agent sees only the paragraph.

We'll return to this in the module about several agents. For now remember that a sub-agent is first of all a way of **keeping the context clean**, and only then a way of working faster.

## Work in sessions

If a task takes hours or days, don't stretch one run. Make many short ones, each with a clean context:

1. **The first session prepares the ground**: it divides the task into small parts, writes a list where all of them are marked "not done", and starts a log.
2. **Each of the following ones** reads the list and the log, takes **one** part, does it, checks it, marks it, writes a line to the log and finishes.

It's like a relay race: people in shifts work the same way, handing over a notebook.

The rules that this rests on:

- a part is marked as done only after a **check**, not because the agent has said so;
- the agent may change only the mark, and can't delete a part or rewrite it to make it easier. A list in JSON helps here: models rewrite it "along the way" less often than ordinary text;
- after each session everything is in a working state: if the next one never comes, what's been done can be used;
- a part that has failed several times in a row is set aside for a person, so as not to block the rest.

## Which one to choose

| What's happening | What to do |
|---|---|
| The room is taken by old results | throw them out |
| A long conversation with many decisions | compact |
| The work has stages and goes on for a long time | notes and sessions |
| Side searches with large results | sub-agents |
| The run takes 15 steps | nothing |
