There's more noise around agents than around anything else, so an interviewer is pleased to hear a calm person who knows when they **aren't** needed.

## The foundations

**What's an agent?** A model in a loop: it chooses a tool, our code performs it, the result returns to the model, and so on until it's done. In a workflow the order of steps is set by code; in an agent, by the model.

**When isn't an agent needed?** If the steps are known in advance. A fixed chain is cheaper, faster and easier to check. An agent is justified when the path depends on what's found along the way.

**How does a tool call happen technically?** We send descriptions of tools with schemas of their arguments. The model doesn't perform anything: it returns a name and arguments. Our code checks and performs them and sends back the result with the same id. So everything that an agent can do is decided by our code.

**What makes a tool good?** A clear name, a description of when to use it and when not, few parameters, an understandable error that tells how to correct it, a short result. Ten good tools are better than fifty similar ones.

**What's MCP?** An open protocol for connecting tools and data to applications with models: a tool is written once as a server, and different clients can use it. It says nothing about security by itself: a foreign server is foreign code and foreign text.

## Reliability

**Why does an agent work in a demo and break in reality?** Errors multiply:

```python
def success(step, steps, caught=0.0):
    """The chance of doing everything right, if a check catches a share of mistakes and the step is repeated once."""
    return (step + (1 - step) * caught * step) ** steps

for steps in (3, 10, 20):
    print(f"{steps:2} steps: {success(0.95, steps):.0%}, with a check {success(0.95, steps, 0.8):.0%}")
```

```text
 3 steps: 86%, with a check 96%
10 steps: 60%, with a check 89%
20 steps: 36%, with a check 79%
```

So: fewer steps, a check after each important one, a possibility to correct a mistake, and a person before what can't be undone.

**An agent goes round in circles. What will you do?** At once: a limit of steps, time and money. Then I'll read the trace: usually a tool returns an unclear error or an empty result, and the model repeats the same thing. I'll correct the text of the error, and add a detection of repeated calls.

**How do you evaluate an agent?** By the result: is the order really cancelled in the database, and not whether it says "cancelled". Then the path: how many steps, extra calls, forbidden actions. Several runs of each case, since the results differ.

**One agent or several?** Start with one. Several are justified when parts of the work are independent and can go in parallel, or need different rights. The price is more tokens and losses in the handover.

## Safety

**What if there are instructions for the agent in a letter?** I assume that the model will obey them sooner or later. So I limit what it can do: read-only rights by default, the user's permissions and not the system's, a confirmation for payments, letters and deletions, a list of allowed addresses, a log of all the actions.

A dangerous combination that's worth naming aloud: access to private data, foreign text in the context, and a way to send something out. If all three are present, a leak is only a matter of time. Take away at least one.

## A question for you

"Tell us about an agent you've made." Prepare it as a story: what the person did by hand before; which tools there were; what it did wrong in the first week; how you limited it; the share of tasks completed without help. If you haven't had one at work, tell about the one from this path's course, and say so honestly.
