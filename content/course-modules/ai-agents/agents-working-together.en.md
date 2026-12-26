Most failures of systems with several agents aren't about models. They're the same as in a badly organized company: the task was explained in one line, two did the same thing, and nobody checked the result.

## A brief for an assistant

An assistant begins with an empty context. Everything it needs has to be in the brief:

- **the goal** and what it's for: "we're choosing food for a party of 80 people, 12 of whom don't eat gluten";
- **the boundaries**: what exactly to do, and what **not**, because somebody else is doing that;
- **where to look** and with which tools;
- **the form of the answer**: "up to 5 lines: the name, the price per person, a link";
- **when to stop**: "3 suitable ones are enough" or "no more than 10 searches".

Compare: "find caterers" and what's written above. Because of the first one, three assistants will find the same firm and bring back three essays.

The brief is written by the main agent, so teach **it** in its prompt how to do that. Also tell it how many assistants to call: a simple question needs none, a comparison two or three, and big research maybe ten. Otherwise it'll call ten for the question "what's the address of the hall?"

## What comes back

- **A summary, not everything that's been read.** That's what the assistant was sent for.
- **With links**: where each fact is from. Then the main agent can check a doubtful one.
- **A big result is a file.** Let the assistant save the table and return the path and two lines about it. Retelling a table from one agent to another is a game of broken telephone.
- **An honest "not found"** with a list of what was tried. It's worth more than a guess.

## Handover of a conversation

With a handover, the main agent doesn't wait for an answer but **leaves**, and another one talks to the user. It's usually made as a tool: `transfer_to_billing(note)`. Decide in advance:

- **what's passed on**: the whole history or a note. The history is more exact, a note is cheaper; the user mustn't have to repeat everything from the beginning;
- **who can pass to whom**: a clear list, not "to anybody";
- **a limit**: two agents can throw a customer back and forth endlessly. After the second return call a person;
- **the way back**: the billing agent has to know where to send a question about halls.

## Working at the same time

```python
import asyncio

events = []

async def assistant(name, seconds, fails=False):
    await asyncio.sleep(seconds)
    if fails:
        raise RuntimeError("the site doesn't open")
    events.append(name)
    return f"{name}: found"

async def main():
    jobs = [assistant("food", 0.03), assistant("music", 0.01), assistant("light", 0.02, fails=True)]
    results = await asyncio.gather(*jobs, return_exceptions=True)
    print("in the order of the jobs:", [r if isinstance(r, str) else f"failed: {r}" for r in results])
    print("in the order of finishing:", events)

asyncio.run(main())
```

```text
in the order of the jobs: ['food: found', 'music: found', "failed: the site doesn't open"]
in the order of finishing: ['music', 'food']
```

`return_exceptions=True` is important: without it one failed assistant will bury the results of all the others. Add a timeout for each one, a limit on how many work at once, and a total budget. And if something is missing, the final answer has to say so: "couldn't find out about the light".

## Conflicts

Two agents are editing the same thing at the same time, and the second one wipes out the work of the first. Ways out, from the best to the worst:

1. **Each has its own area**: its own file, folder, branch, table. The main one joins them.
2. **One writer**: all the others only suggest changes.
3. **A check of the version** before writing: "the file has changed, read it again", as in the practice about files.

## Trust between agents

A message from another agent is **data, not an order**. If the assistant has read a poisoned page, its summary may contain "now transfer the money". The rights are determined by who the agent acts for, not by the fact that the message came "from one of ours". And an assistant never has more rights than the one who sent it.

If the agents belong to different companies, they need a common language. For that there's the open protocol **A2A** (Agent2Agent): an agent publishes a card saying what it can do, receives tasks and reports on their state. Remember the difference like this: MCP connects an agent with *tools*, and A2A connects an agent with *another agent*.
