## A review is an exchange of arguments

A code review is where most programmers argue most often. A comment such as "I don't like this" gives the author nothing to check. A useful comment has a form you know: *a claim with a reason and, if possible, a counterexample.*

| Instead of | Better |
|---|---|
| "This is wrong." | "For an empty list, `a[0]` is `undefined`, and line 14 throws." |
| "Too complicated." | "The three conditions are the same as `!paid \|\| late`. Shall we write that?" |
| "Why like this?" | "I'd have expected a map here, since we look up by id. Is there a reason for the list?" |
| "Best practice is…" | "If this throws, the connection stays open. `finally` would close it." |

The first row is the strongest kind of comment: **an input for which the code does the wrong thing**. It ends every discussion, because it can be tested.

## What a reviewer checks

Everything in this course, in one list:

1. **Does it do what's intended?** What is the contract? For which inputs doesn't it hold?
2. **Conditions**: which cases are missing? Do two overlap? Is the negation right? What about `null`?
3. **Loops**: first, last, how many, empty?
4. **State**: what if it's called twice? What if it stops in the middle?
5. **Names**: do they say what's true?
6. **Tests**: which change in the code would *not* turn a test red?

Read the tests first. They tell you what the author thinks the code should do. Then ask what they didn't think of.

## How sure, how important?

Say it explicitly. Otherwise the author can't tell a security hole from a matter of taste:

- **must**: it's wrong, and here's the case;
- **should**: it works, but this will hurt later, because…;
- **could / nit**: taste, feel free to ignore it;
- **question**: I don't understand it (perhaps a comment is missing).

If a tool can decide the matter (formatting, unused variables), let the tool do so. People should discuss what only people can see.

## Chesterton's fence

You find a strange line:

```js
await sleep(200);   // don't remove
```

The writer G. K. Chesterton described a reformer who wants to clear away a fence because he sees no use for it. That, says a wiser colleague, is exactly why he mustn't: first he has to find out what the fence is for, and then they can talk about removing it.

It isn't a plea to keep everything. It's an order of work: **first find out why, then decide.** `git blame`, the old ticket, a question to the author. Perhaps the reason has gone, and you can delete it with a clear conscience. Perhaps an external service needs those 200 ms, and you've just saved a night.

And for the writer: leave the reason, not the warning. `// The payment provider returns 409 if we ask again within 200 ms (ticket 1312)`.

## Receiving criticism

- The comment is about the code. The code isn't you.
- First understand: "You mean that for two users at the same time, the second one overwrites the first?"
- Is there a case that goes wrong? Then thank them; it would have been worse in production.
- Do you disagree? Give a *reason*, not a rank. "The list never has more than ten elements, so the double loop is fine here. I'll add a comment."
- If a reviewer misunderstood it, the next reader will as well. Improve the code rather than explaining it in the comments of the review.

## When you don't agree

1. Make sure you're talking about the same thing: repeat the other position until they say "yes".
2. Sort: facts, words, predictions, values (previous lecture).
3. After the third round of comments, talk. Text loses too much.
4. Is it easy to change later? Then let the author decide. They'll have to live with it.
5. Is it hard to change? Then get a third person, and write down the decision with its reason.

**Disagree and commit**: when a decision has been made after an honest discussion, support it fully, even if you had argued for something else. Reopen it if there are *new facts*, and not because you still don't like it.

## Summary

- The best comment is an input that breaks the code.
- Say how important it is, and leave taste to tools.
- Find out why the fence is there before you remove it.
- Two-way doors: the author decides. One-way doors: decide together and write it down.
