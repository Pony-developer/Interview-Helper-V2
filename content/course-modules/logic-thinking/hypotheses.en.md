## Debugging is science in a hurry

A bug is a contradiction: you believe that the program does X, and it does Y. So at least one of your beliefs is false. Debugging means finding out which. That's the job of science, and the same method works:

1. **Observe** exactly what happens.
2. **Form a hypothesis** that explains it.
3. **Derive a prediction**: if the hypothesis is right, then *this* must be visible.
4. **Test** it, best where the hypothesis would fail.
5. **Drop or refine** it. Repeat.

Most wasted debugging time comes from skipping step 3: something is changed "to see whether it helps", without anyone being able to say what the result will mean.

## Observing

"It doesn't work" isn't an observation. A useful one answers:

- What did you do, what did you expect, what happened instead? **Word for word**: the complete error message.
- When, where, for whom? Always or sometimes? Since when?
- What is **different** in the cases where it works?

The last question is the most productive one. "Fails in Safari, works in Chrome." "Fails for users whose name contains an apostrophe." The difference between the working and the failing case nearly *is* the diagnosis.

## A good hypothesis can fail

> H1: "Something's wrong with the cache."
> H2: "After an update, the cache still returns the old entry, because it's keyed by id and isn't cleared on save."

H1 fits any result. H2 forbids things: *if I wait until the entry has expired, the new name must appear*; *if I change something else, it isn't affected*. The philosopher Karl Popper made this the mark of science: a statement says something only if you can name an observation that would refute it.

Before each test write one sentence: **"If H is right, I'll see …; if not, I'll see …"** If both halves are the same, don't bother to run the test.

## The logic of testing

A hypothesis H predicts P: H → P.

| Result | What follows |
|---|---|
| ¬P | ¬H (modus tollens). The hypothesis is dead. |
| P | H **may** be right. Nothing's proved: that would be affirming the consequent. |

So refuting is certain, and confirming isn't. That's why you should look for tests that can *kill* your favourite. If it survives serious attempts, trust in it grows, above all if the prediction was surprising: "if I'm right, the error must appear exactly every 300 seconds."

(In reality a prediction never depends on H alone but on H **and** all sorts of assumptions: that the new version is really deployed, that the log is complete, that you're looking at the right server. If the test refutes H, one of *those* may be false. "Is my change actually running?" is a check that's embarrassingly often useful.)

## Several hypotheses at once

With just one hypothesis, you fall in love. You see confirmation everywhere, and explain away what doesn't fit. The remedy is easy: **write down at least three** before you test the first.

Then choose the test that separates them best:

| | page slow in all browsers | slow with an empty database |
|---|---|---|
| H1: slow query | yes | **no** |
| H2: large images | yes | yes |
| H3: browser extension | **no** | yes |

The first test separates H3 from the others, the second H1. A test for which all hypotheses predict the same is worthless.

And order them: first the ones that are **likely and cheap to check**. A look at the log takes ten seconds. Suspecting the compiler comes last.

## One change at a time

If you change three things and the bug is gone, you don't know which one it was, and perhaps two of them are new bugs. Change one, look, *change it back* if it had no effect.

Keep a list:

```text
14:05  H: old cache entry. Test: restart the cache → still wrong. ✗ not the cache
14:12  H: replica lags behind. Test: read from the primary → right! ✓ stays in the running
14:15  Prediction: the lag must be > 2 s. Measured: 4.1 s ✓
```

It costs a minute, and prevents testing the same thing twice. It's also half of the incident report.

## Discovering rules

In the experiment by Peter Wason, people were told that 2, 4, 6 fits a rule, and could test their own triples. Most tested only examples that *fit* their idea and heard "yes" each time, and announced a wrong rule. To test an idea, choose an example that, **according to your idea, should be rejected**. The practice lets you play this. Notice how strange it feels to hope for a "no".

## Summary

- A bug means that one of your beliefs is false.
- A hypothesis has to forbid something; write down the prediction first.
- A failed prediction refutes; a fulfilled one only supports.
- Three hypotheses, one change at a time, a written list.
