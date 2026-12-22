## Deciding is a skill

Good decisions sometimes end badly, and bad ones well. All you can control is the **process**: which options you considered, what you knew, how you weighed it.

## How much effort does it deserve?

| | Easy to undo | Hard to undo |
|---|---|---|
| **small effect** | decide now (a name, a colour) | brief check |
| **large effect** | try it, look, correct (feature flag) | **take your time here** (data model, public API, hiring) |

Most decisions belong in the first column and get treated as if they were in the last cell. The *speed* of reversible decisions is worth more than their perfection. Often you can turn a one-way door into a two-way door: a flag, a thin layer in between, a pilot with one team.

## More than two options

"Shall we do X or not?" is a bad question; it hides the alternatives. Look for at least three, among them always *do nothing* and *the cheapest version that solves 80%*. Research on organisations suggests that decisions with only one option on the table fail clearly more often than those with several.

## The decision matrix

If several criteria matter:

1. choose the criteria and give them weights, **before** you rate the options;
2. rate each option, say from 1 to 5;
3. multiply and add up.

| | weight | Library A | Library B | Own code |
|---|---|---|---|---|
| fits our case | 5 | 3 | 4 | 5 |
| maintenance | 4 | 4 | 4 | 1 |
| learning effort | 2 | 5 | 2 | 3 |
| **total** | | **41** | **40** | **35** |

Three warnings:

- 41 against 40 is a **tie**. The numbers are estimates.
- Some criteria are **conditions, not weights**. If the licence isn't allowed, no number of points can make up for it. Cross out such options first.
- Watch what you do if the result displeases you. If you start turning the weights until your favourite wins, you had already decided. That's useful to know as well: *which criterion did I forget to write down?*

Its true value is not the sum. It's the conversation about weights.

## Pre-mortem

Imagine: *it's a year from now, and the project has failed completely. Write down why.* Five minutes, everybody for themselves.

It's a trick against optimism. "What could go wrong?" gets polite answers. "It went wrong, why?" gets honest ones, since now nobody is criticising the plan; they're explaining a fact. Then go through the list: what can we prevent, what do we need to notice early?

## Trade-offs

There are few best solutions, but many exchanges: memory for speed, consistency for availability, flexibility for simplicity. If someone shows you only the advantages, ask: **what do we pay for it?** If the answer is "nothing", they haven't understood it yet.

Also look at the **opportunity cost**: what will we *not* do in these three months? A feature isn't good if it's useful. It's good if it's more useful than the best thing you'd otherwise do.

## Good enough

The best phone, the best library, the best name: the search itself costs something. Decide beforehand what's *good enough*, and take the first option that fulfils it. (Herbert Simon called it *satisficing*.) Keep looking only where the difference between good and best really matters.

## Writing decisions down

An **architecture decision record** (ADR) takes ten minutes:

```text
# 12. Orders are stored in PostgreSQL
Date: 2027-02-03 · Status: accepted

Context:   Orders refer to users and products. About 200 writes/s at peak. Two of us know PostgreSQL.
Decision:  PostgreSQL, one instance with a replica.
Rejected:  MongoDB (we need transactions across orders and stock), own files (no).
Consequences: Scaling writes beyond one machine will be hard. We look at it again at 2,000 writes/s.
```

In two years someone will ask "who came up with *that*?" The record answers with the context of the time, and the last line even says when the decision expires.

## Summary

- Effort according to reversibility. Make doors swing both ways.
- At least three options, one of them "do nothing".
- Criteria before ratings; hard conditions first; close results are ties.
- Pre-mortem before, a record afterwards.
