## Reasoning when you don't know

Logic deals with what's certain. Most decisions are made without certainty: will the disk fail this year, is this alert real, is it worth caching? Probability extends logic to such questions: 0 means impossible, 1 certain, and everything in between is measured.

## Three rules

**1. Equally likely cases: count.** P = favourable / possible. The chance of an even number on a die: 3/6.

**2. Not: subtract from 1.** P(not A) = 1 − P(A).

**3. And: multiply**, but only if the events are **independent**, that is, if one says nothing about the other. Two dice both show six: 1/6 · 1/6 = 1/36.

"Or" follows from them: P(A or B) = P(A) + P(B) − P(A and B). Adding without subtracting is right only if both can't happen at once.

## "At least one": go through the opposite

> A server fails on a given day with a probability of 1%. You have 100 servers. How likely is it that at least one fails today?

Not 100%. Take the opposite: none fails, 0.99¹⁰⁰ ≈ 0.37. So at least one fails with about **63%**.

This is the most useful calculation in the module. At large scale, rare things happen daily:

| Chance per request | Requests per day | Expected per day |
|---|---|---|
| one in a million | 50 million | 50 |

"That practically never happens" is a statement about small numbers.

It works the other way for chains: a page that needs 5 services, each available 99.9% of the time, is available 0.999⁵ ≈ 99.5%. And for redundancy: two independent servers with 99% each are both down in 0.01 · 0.01 = 0.0001. That gives 99.99%.

The little word is *independent*. Two servers in the same rack, with the same bug and the same certificate expiring, don't fail independently. The calculation then describes a wish.

## The birthday problem

> How many people do you need so that two of them share a birthday with more than 50%?

Most say 183. It's **23**. We aren't asking about *your* birthday but about any pair, and 23 people form 23 · 22 / 2 = 253 pairs.

By the opposite: all different = 365/365 · 364/365 · 363/365 · … For 23 people the product drops below 0.5.

The rule of thumb: with N possible values, expect the first collision after about **√N** draws (more exactly 1.2 · √N for 50%).

| Id | Possible values | A collision is likely after about |
|---|---|---|
| 32 bits | 4.3 billion | 77,000 |
| 64 bits | 1.8 · 10¹⁹ | 5 billion |
| 122 bits (UUID v4) | 5.3 · 10³⁶ | 2.7 · 10¹⁸ |

So a random 32-bit id isn't enough for a table with a million rows, although "four billion" sounds enormous.

## Conditional probability

P(A | B) is the probability of A **if we know that B**. We look only at the cases in which B happened.

> Of 100 requests, 20 come from mobile phones, 5 of which fail. In total, 10 fail.
> P(fails | mobile) = 5/20 = 25%. P(mobile | fails) = 5/10 = 50%.

These are two different numbers, and mixing them up is so common that it has a name (*the prosecutor's fallacy*). "Most attackers use a VPN" doesn't mean that most VPN users are attackers. You know this structure: it's the converse. The next lecture is about it.

## Independence and memory

A fair coin has shown heads five times in a row. The next throw? 50%. The coin doesn't remember. The belief that tails is "due" is the **gambler's fallacy**.

But if a coin shows heads twenty times in a row, doubt that it's fair. In life the probabilities aren't printed on the thing; you learn them from the results.

## The three doors

> Behind one of three doors is a car, behind the others are goats. You choose a door. The host, who knows where the car is, opens *another* door with a goat. Should you switch?

**Yes**: switching wins in 2 of 3 cases. Your first choice is right with 1/3. If it was wrong (2/3), the remaining door has the car. The host gave you information, because he *couldn't* open just any door.

If intuition protests, imagine 100 doors: you choose one, the host opens 98 with goats. Would you stay?

And if you still don't believe it, simulate it, as you'd do with any claim about a program. Twenty lines of code settle a discussion that has filled entire books.

## Summary

- Multiply only what's independent. For "at least one", go through "none".
- Rare × many = daily.
- Collisions come after about √N draws, not N.
- P(A | B) isn't P(B | A).
