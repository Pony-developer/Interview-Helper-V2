## English is a lossy format

Natural language works because the listener repairs it. A colleague says "delete the old and unused files" and you guess what they mean. A program doesn't guess; whoever writes the condition decides, often without noticing that there was something to decide.

Here are the places where that happens most.

## "And" that means "or"

> Show orders from Kyiv and Lviv.

No order comes from both cities. The speaker lists two groups to *include*, and for a single order the condition is `city == Kyiv || city == Lviv`. The word "and" joins the groups; the condition talks about one element.

Test: say the condition about **one** item. "This order is from Kyiv and from Lviv" sounds absurd, so it must be "or".

## "Or": inclusive or exclusive?

- "You can pay by card or in cash": probably one of the two.
- "Admins or authors may edit the post": of course an admin who is also the author may.

In logic, and in code, **or is inclusive** unless we say otherwise. When exactly one is meant, say "either … or …, but not both".

## "Not" that reaches too far, or not far enough

> All tests didn't pass.

Did *none* pass, or did *not all* pass? The first is a disaster, the second is a normal Tuesday. Write "no test passed" or "at least one test failed".

> Don't send emails to users who are inactive or unsubscribed.

The negation covers the whole "inactive or unsubscribed": send only if the user is active **and** subscribed.

## "If", "only if", "unless"

| English | Formula |
|---|---|
| If the payment succeeds, the order is confirmed. | pays → confirmed |
| The order is confirmed **only if** the payment succeeds. | confirmed → pays |
| The order is confirmed **if and only if** the payment succeeds. | confirmed ↔ pays |
| The order is confirmed **unless** the payment fails. | ¬fails → confirmed |

The first two aren't the same. "Only if" states a *requirement*: no confirmation without payment. It leaves open that a paid order gets rejected for another reason. Module 2 covers this in detail, because it's the most common logic mistake in specifications.

## Hidden groupings

> Free delivery for members and orders over $50 placed before noon.

At least three readings:

1. `member || (over50 && beforeNoon)`
2. `(member || over50) && beforeNoon`
3. `member && over50 && beforeNoon`

They disagree for a member who orders a $20 book at 3 p.m. **Find a case where the readings differ and ask about that case.** Don't ask "did you mean the first or the second formula?" Ask "a member buys a $20 book at three in the afternoon: free delivery or not?" Anyone can answer that, and the answer picks the formula.

## Vague quantities and edges

- "between 10 and 20": are 10 and 20 included?
- "within 30 days": calendar or working days? From the order or from the delivery? In whose time zone?
- "a few retries", "large files", "recent orders": you will have to choose a number, so choose it with somebody.
- "the last user": the most recent, or the final one in the list?

## "It", "this" and "the same"

> When the service calls the gateway and it times out, log it.

Which one times out? What gets logged: the timeout, the call, the gateway's name? Pronouns are cheap for the writer and expensive for the reader. In specifications, repeat the noun.

## A routine for vague requirements

1. **Extract the atoms** and give them names.
2. **Write the condition** as a formula, with brackets.
3. **List at least one case** in which two readings give different results.
4. **Ask about the case**, not about the formula.
5. **Write the answer down as an example** next to the rule. It will become a test.

Take "Users can comment if they are verified and have bought the product or are moderators":

| Case | verified | bought | moderator | Reading A: `(v && b) \|\| m` | Reading B: `v && (b \|\| m)` |
|---|---|---|---|---|---|
| a moderator who isn't verified | no | no | yes | may comment | may not |

One row, one question to the product owner, and an entire class of bugs never gets written.

## Summary

- Say conditions about a single item; "and" often turns into "or".
- "Or" is inclusive by default; "only if" points the other way from "if".
- Don't argue about formulas: find a case where the readings differ, and ask about it.
