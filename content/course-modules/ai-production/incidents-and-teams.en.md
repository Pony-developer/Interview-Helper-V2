However well everything's done, one day something will break. The difference between a good team and a bad one isn't in the number of incidents but in what happens in the first ten minutes and in the week after.

## A runbook

At three o'clock at night nobody thinks well. So for every alert there's a page written in advance, in simple words:

1. **What does this mean?** "More than 5% of the clients aren't getting an answer."
2. **How to check it?** A link to the graph and the query to the traces.
3. **What to do first?** "Turn on the spare model: the switch is here."
4. **If it didn't help?** "Turn the assistant off. Clients will see the contact form."
5. **Whom to call?** A name, a telephone number, and who replaces that person.

A test of a runbook: give it to a colleague who didn't write it, and don't help.

## First extinguish, then find out

In the first minutes the aim isn't the cause but **stopping the harm**. Roll back, switch, turn off, and only then investigate, with a calm head and with the traces that were saved. The most frequent mistake is to look for the cause for forty minutes while clients keep getting nonsense.

In a serious incident the roles are divided: one person leads and decides, the second repairs, and the third writes to the clients and the management. When everyone's repairing, no one's answering.

## A postmortem without the guilty

Within a few days, while everyone still remembers, they write a **postmortem**:

- what happened and whom it affected, with numbers;
- a timeline by the minute: when it began, when we noticed, when it was fixed;
- why it happened, and why **we didn't notice earlier**;
- what was lucky;
- what we'll do: 2–4 tasks, each with a person and a date.

Not "Taras made a mistake" but "one person could change the prompt without a check". If people are punished for incidents, they'll simply stop reporting them.

Two numbers show whether you're getting better:

```python
incidents = [("the cache mixed up clients", 0, 95, 110), ("the provider went down", 0, 2, 9), ("the prompt lost a language", 0, 60, 75), ("a loop of an agent", 0, 240, 250)]

detect = sum(noticed - began for _, began, noticed, _ in incidents) / len(incidents)
repair = sum(fixed - noticed for _, _, noticed, fixed in incidents) / len(incidents)
print(f"on average we notice in {detect:.0f} minutes and fix in {repair:.0f}")
print("noticed the slowest:", max(incidents, key=lambda one: one[2] - one[1])[0])
```

```text
on average we notice in 99 minutes and fix in 12
noticed the slowest: a loop of an agent
```

This team repairs quickly and notices slowly. So it needs not another spare model but better alerts: for money, and for quality.

## Who does all this

In a small team it's one person with several hats, but the hats are still different: somebody is responsible for the quality of the answers and the set of cases, somebody for the service being alive, somebody for the data and the law, somebody for what this is all for. It's bad when a hat belongs to nobody. Write a name against each.

## Levels of maturity

| The level | What it looks like |
|---|---|
| 0 | a notebook, a manual release, clients report the errors |
| 1 | versions, a set of cases, a log, a button for a rollback |
| 2 | a gate before a release, a canary, alerts, a budget |
| 3 | training and checks by themselves, incidents become tests, the platform is common |

There's no need to strive for the third level immediately. For one assistant with a thousand questions a day, the first is a must, the second is worth it, and the third will cost more than it'll bring. Add what the **last incident** lacked.
