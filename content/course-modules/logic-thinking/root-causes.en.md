## The bug behind the bug

> The service crashed because the disk was full.

Delete old logs, done? In four weeks the disk is full again. The full disk was a **symptom** with a history.

## Five whys

Developed at Toyota: ask "why?" until you reach something whose change prevents a whole class of failures.

1. Why did the service crash? *The disk was full.*
2. Why was it full? *The logs were never deleted.*
3. Why not? *Log rotation wasn't set up on this server.*
4. Why not? *The server was set up by hand; the template has rotation.*
5. Why by hand? *The template doesn't support this type of machine.*

Each level offers a different repair: delete the files · set up rotation · check all servers for it · extend the template. The deeper ones cost more and prevent more. You needn't always go to the bottom, but choose the level **on purpose**.

The method has weaknesses, too:

- It pretends that there's *one* chain. Most accidents need several conditions at once: the disk was full **and** the alarm didn't go off **and** the replacement server had the same fault. Draw a tree, not a line: at each level ask "what else had to be true?"
- It tends to stop at a **person**: "because Oleh forgot". That's not the end. Why was it possible to forget? Why did nobody notice? A process that works only if nobody ever forgets anything doesn't work.
- Each "because" is a claim and needs evidence, otherwise you've only told a plausible story.

## Necessary, sufficient, contributing

Using the words from module 2:

- **Necessary**: without it, the failure wouldn't have happened. (*But for* the full disk, no crash.)
- **Sufficient**: with it, the failure happens every time.
- A single event is rarely sufficient. Usually it's a *combination* that's sufficient, and each part of it is necessary.

That's good news. To prevent the failure, it's enough to remove **one** necessary part. Choose the one that's easiest to remove reliably. In safety engineering it's called the Swiss cheese model: each layer of protection has holes, and an accident needs all the holes to line up.

## Occam's razor, with care

If several hypotheses explain everything equally well, begin with the **simplest**, the one with the fewest additional assumptions. "Our new code has a bug" beats "the compiler, the CPU and the database have an error at the same time".

That's a rule for the *order of testing*, not a proof. And "simple" means few assumptions, not "easy to understand" or "the one I like".

The counterweight: a patient can have as many diseases as they please. When one hypothesis explains only some of the symptoms, there may be **two bugs**. Typical sign: you fix something real, and the error becomes rarer but doesn't disappear.

## Has it really been fixed?

"It hasn't happened again" isn't enough if it happened once a week. You need:

1. a **test that fails** without the repair and succeeds with it. If you've never seen it fail, you don't know what it tests;
2. an **explanation** that covers *all* the observations. The odd detail that doesn't fit ("but why only on Tuesdays?") is where the truth is hiding;
3. ideally, a prediction: "then the memory must also stay flat." Look.

If a bug disappears and you don't know why, it hasn't disappeared.

## Look for relatives

When the cause is known, ask:

- **Where else** did we write the same mistake? (Search the code.)
- **Why did nobody see it earlier?** A missing test, a missing alarm, a silent `catch {}`?
- **What would have shortened the search?** A better error message, an id in the log?

These three questions take ten minutes after each serious bug, and they're the difference between a team that repairs and a team that improves.

## Writing it down

A good incident report without blame:

| Part | Content |
|---|---|
| Summary | two sentences: what, for whom, how long |
| Timeline | times and *observations*, not interpretations |
| Causes | the tree of conditions, with evidence |
| What went well | what limited the damage |
| Actions | few, concrete, each with a name and a date |

"Without blame" isn't a courtesy. People who fear punishment leave out exactly the details you need.

## Summary

- Ask why until the answer prevents a class of failures; expect a tree, not a chain.
- "Human error" is the start of the analysis.
- Remove one necessary condition, the easiest one to remove reliably.
- Fixed means: a test that failed before, and an explanation without leftovers.
