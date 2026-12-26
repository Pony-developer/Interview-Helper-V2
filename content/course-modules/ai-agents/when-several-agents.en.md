"A team of agents: a manager, an analyst, a programmer and a tester" looks impressive in a drawing. In practice one agent with good tools beats such a team more often than not. Let's see when several really are better.

## Real reasons

1. **Clean contexts.** A side job requires reading a hundred pages, and the answer to it is one paragraph. A separate agent will read them in its own window, and the main one will get only the paragraph.
2. **Parallelism.** Ten independent questions can be researched at the same time.
3. **Different rights.** One agent reads letters from strangers and can't do anything else. Another one can pay but never sees the letters. This is a boundary that no persuasion will get across.
4. **Different instructions and tools.** If there are so many rules for sales and for support that they get in each other's way, divide them.

"Because people also work in departments" isn't a reason. People have departments because one person can't know everything. A model knows the same things in every role, and calling it "an experienced analyst" doesn't add any knowledge.

## What it costs

Anthropic described its system for research, in which a main agent sends out assistants. On their internal tests it did 90% better than a single agent. And the price: agents spend about 4 times more tokens than a chat, and several agents about 15 times.

```python
def compare(topics, pages, page=1500, answer=400, start=2000, joining=3000):
    """The input tokens and the time in steps: one agent or one assistant for each topic."""
    def run(steps):                                # the history grows with every page
        return sum(start + page * step for step in range(steps + 1))
    alone = run(topics * pages)
    several = topics * run(pages) + joining + topics * answer
    return alone, several, topics * pages + 1, pages + 3

for topics, pages in ((2, 3), (5, 8), (10, 10)):
    alone, several, long, short = compare(topics, pages)
    print(f"{topics:>2} topics of {pages:>2} pages: one agent {alone:>9,} tokens, {long:>3} steps | several {several:>9,} tokens, {short:>2} steps")
```

```text
 2 topics of  3 pages: one agent    45,500 tokens,   7 steps | several    37,800 tokens,  6 steps
 5 topics of  8 pages: one agent 1,312,000 tokens,  41 steps | several   365,000 tokens, 11 steps
10 topics of 10 pages: one agent 7,777,000 tokens, 101 steps | several 1,052,000 tokens, 13 steps
```

Interesting: on wide tasks several agents may even spend **less** than one that drags all the pages along to the end. The famous "15 times" comes from the fact that they're usually given far bigger tasks and dig much deeper. So don't guess, count for your own case.

But the calculation doesn't show the main cost: **something is lost at every handover**. An assistant doesn't know what the user said at the beginning, and the main agent doesn't know what the assistant saw but didn't mention.

## When it's better not to

- **The parts depend on each other.** Two agents write two halves of one text or one program without seeing each other's decisions, and the halves don't fit together.
- **Everyone needs the same context.** If each one has to be told everything, you'll pay for it several times.
- **The task is short.** An agreement will take longer than the work.

A handy rule: **reading is easy to divide, writing is hard**. Let several search, and let one make the decisions and write.

## Shapes

| Shape | How it works | Example |
|---|---|---|
| The main one and assistants | the main one divides the work, receives results and answers | research |
| Handover | the conversation goes over entirely to another agent | support: from the general to the billing one |
| Conveyor | each one does its stage | a draft → facts → an editor |
| Author and inspector | the second one checks the first with fresh eyes | code and its review |

There are also "discussions", where several agents argue as equals. They're the hardest to control: they agree politely, go round in circles and have nobody responsible for the result. Start with the first shape: it always has somebody in charge.

## Start with one

The path is the same as from a workflow to an agent. Make one agent, measure it, find what exactly it lacks. If it's "gets lost among the pages it has read", add an assistant for searching as an **ordinary tool**: `research(question) -> summary`. The main agent doesn't even know that there's another agent behind this function.
