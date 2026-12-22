## And then what?

> The support team is overloaded. We hire two people. → Answers come faster. → Customers write more often, as it's so convenient. → The support team is overloaded.

The first effect was right; the plan still didn't work. **Second-order thinking** asks "and then what?" at least twice, and thinks about *how others will react*.

| Measure | First effect | Then |
|---|---|---|
| more retries | fewer errors | in an outage: the overloaded service gets triple load |
| a bonus per closed ticket | more closed tickets | tickets are split up, or closed too early |
| a stricter password rule | "safer" passwords | sticky notes on the monitor |
| a wider road | less traffic jam | more people drive |

## Feedback loops

An effect that comes back to its cause is a loop.

**Reinforcing (+)**: more leads to more. Interest, viral growth, but also: slow answers → users reload → more load → slower answers. Bad code → no time → worse code. Such loops look harmless for a long time and then explode.

**Balancing (−)**: more leads to less. A thermostat, autoscaling, a full queue that turns away new work. They keep a system stable, *if they react in time*.

The third ingredient is **delay**. In an unfamiliar shower: turn it up, nothing happens, turn it up further, scalding, turn it down… An autoscaler that needs 5 minutes to start servers and measures once a minute swings in the same way. The cure for swinging: smaller steps, or less delay. *Not* stronger reactions.

To see it, draw it: boxes for quantities, arrows "+" (moves in the same direction) and "−" (in the opposite direction). A loop with an *even* number of minus signs reinforces; with an *odd* number it balances. (It's the parity of negations: two cancel out.)

## Bottlenecks

A chain delivers as fast as its slowest part. If the review takes 3 days, faster programming only creates a longer queue in front of the review.

1. Find the bottleneck (where does work pile up?).
2. Make sure it never waits and does nothing unnecessary.
3. Align the rest with it.
4. Only then enlarge it, and look for the next one.

Improvements anywhere else are an illusion. It's Amdahl's law for organisations.

Queues have a nasty property: waiting time explodes shortly before full load. In a simple model it's proportional to u / (1 − u):

| Utilisation u | 50% | 80% | 90% | 95% | 99% |
|---|---|---|---|---|---|
| waiting time (in units of work) | 1 | 4 | 9 | 19 | 99 |

A server at 95% isn't "well used"; it's close to the edge. Neither is a person with a calendar that's 95% full.

## Goodhart's law

> When a measure becomes a target, it ceases to be a good measure.

Lines of code, test coverage, story points, closed tickets: each says something *as long as nobody is judged by it*. 100% coverage can be reached with tests that check nothing.

Use pairs that keep each other in balance: speed **and** error rate; closed tickets **and** reopened ones. And look at reality now and then, not only at the number.

## Unintended effects

Whoever uses a system will find all its possibilities. With enough of them, somebody will depend on every behaviour of your interface that can be observed, promised or not (*Hyrum's law*). So a harmless bug fix breaks a customer who relied on the bug.

Before you change something, ask:

- Who uses this, and *how* (not how they should)?
- What will people do to get around it?
- What happens if everybody does it?
- How shall we notice that it went wrong, and how do we get back?

## Where to intervene

The obvious place is often the wrong one. In rising order of effect:

1. change numbers (a limit, a timeout);
2. change buffers and delays;
3. change the flow of information (who sees what, when);
4. change the rules;
5. change the goal.

If a team learns of production errors only from an email by another department, a dashboard on their wall may achieve more than ten new rules.

## Summary

- Ask "and then what?" twice, and think of people's reactions.
- Look for loops: reinforcing, balancing, and the delay in them.
- Improve the bottleneck; leave air before full load.
- A number that becomes a target loses its meaning; balance it with a second one.
