An ordinary program fails with an error and the number of a line. An agent fails politely: it does twenty reasonable-looking steps and gives a wrong answer. The mistake was at step 4, and you see it at step 20.

## Without a trace there's nothing to debug

Write down each run as a tree of events: a request to the model, a call of a tool, a launch of an assistant. For each of them keep the beginning and the end, the input and the output **in full**, the tokens, the version of the prompt and the model, the reason for stopping.

"In full" is important. When only "called search, ok" is in the log, you'll never know that the search returned an empty list, and the agent decided that there were no bookings. And mask personal data and keys before writing: more people see the log than the database.

There's a common standard for such records, OpenTelemetry, and a number of ready viewers. But a file with lines of JSON is a perfectly good beginning.

## Read from the end to the beginning

1. What's wrong in the answer? Name one exact false statement.
2. Where did it come from? Go back to the step where it appeared **for the first time**.
3. What did the model see at that moment? Open its context, all of it, just as it was.
4. Would a person in its place, having only this text, act correctly?

The fourth question is the main one. If a person wouldn't manage either, the fault isn't in the model but in what you gave it.

## Typical diagnoses

| What you see | Where the cause usually is |
|---|---|
| Didn't call the needed tool | the description doesn't say when it's needed |
| Called it with wrong arguments | unclear names of parameters, no example |
| Got an error and carried on as if nothing had happened | the text of the error doesn't say what to do |
| An empty result was taken for "there's none" | `[]` instead of "nothing found for X; try without the date" |
| Forgot a requirement from the beginning | the history is too long, the task isn't repeated |
| "Done!", but it isn't | no check in the loop |
| Did more than it was asked | the boundaries aren't described |

Notice that in almost every line the correction is in a tool or in the context, not in the words "be more careful".

## Repeat the moment, not the whole run

Launching the whole agent to check one correction is slow and unreliable: it may not even reach this step. You have a trace, so take the messages up to the bad step, change **one** thing and ask the model ten times.

```python
from collections import Counter

def replay(messages, description, times=10):
    """A scripted model: with a vague description it calls the right tool only sometimes."""
    good = 9 if "before booking" in description else 4
    return Counter("free_halls" if i < good else "book_hall" for i in range(times))

messages = [{"role": "user", "content": "The Attic on 7 May, please"}]
print("before:", dict(replay(messages, "Returns halls")))
print("after: ", dict(replay(messages, "Returns the halls free on a date. Call it before booking")))
```

```text
before: {'free_halls': 4, 'book_hall': 6}
after:  {'free_halls': 9, 'book_hall': 1}
```

The model here is scripted, but the technique is real: 4 out of 10 and 9 out of 10 are already a difference that's worth launching the full set for. And be sure to launch it: a correction for one task often spoils another.

## From one failure to a hundred

You can't read a thousand traces, but you can sort them. Let code look for what's easy to recognize: circles, runs that ended with an error, huge results, numbers in the answer that were nowhere in the results. You'll write such a check in the practice.

Then read twenty by hand and write down in your own words what went wrong in each. Group them. Usually two or three causes give most of the failures, and it's clear what to begin with. This is dull work, and it's also what improves an agent the most.

## The cycle

A complaint → a trace → the first wrong step → a new task in the set → a correction → a replay of the moment → the whole set → release. If you skip the fourth step, the same mistake will come back in a month.
