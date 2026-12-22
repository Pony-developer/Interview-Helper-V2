## Halve what's possible

You know it worked in January and is broken now. In between there are 1,000 commits. If you read them one by one, it takes days. If you test the one in the middle, 500 are out, whichever way it goes. After 10 tests, one is left, since 2¹⁰ = 1024.

```text
git bisect start
git bisect bad                 # now
git bisect good v2.3           # January
# git checks out the middle; test, then say good or bad; repeat
git bisect run npm test        # or let a script do it
```

## What bisection needs

Behind it is the invariant of binary search: **everything before the border is good, everything from the border on is bad.** That gives the conditions:

1. **One end is good, the other bad.** *Check both!* Often enough the "good" old version is broken as well. Then it isn't the code; perhaps the data, or the environment.
2. **One switch.** If the bug came, went and came back, you'll find *one* border but not necessarily the first.
3. **A reliable test.** If the bug appears only sometimes, "good" may mean "lucky this time". One wrong "good" sends you into the wrong half, and all further tests are in vain.

For flaky bugs: repeat the test. If it shows up in 50% of the runs, then after 7 runs without it the chance of a mistake is (1/2)⁷, less than 1%. For a bug in 10% of the runs, you need 44 runs for that. It pays to first make the bug more frequent (more load, less memory, a delay in the critical place).

## Not only commits

Bisection works wherever there's an order and a border between good and bad:

| What | Halving |
|---|---|
| a long pipeline | is the data still right after step 8 of 16? |
| a big input file | does it fail with the first half? |
| a long page | remove half of the components |
| configuration | default values for half of the settings |
| the network | does the packet arrive at the middle hop? |
| time | was the balance right at noon? |

The most important question in a chain is: **"where is it still right?"** Everyone who starts at the end and reads backwards, or at the beginning and reads forwards, takes n steps.

## Minimise the example

A bug report with 3,000 lines of input helps nobody. Remove half: does it still fail? Then stay with this half. If not, try the other. If neither half fails alone, the bug needs something from *both*: remove smaller pieces. This is called **delta debugging**, and there are tools for it.

The result is a **minimal reproducible example**: nothing in it can be removed without the bug vanishing. In at least half the cases you find the cause while making it. In the others, someone can help you in five minutes.

## Isolate

Bisecting is a special case of a general idea: **change the environment until exactly one difference separates "works" from "doesn't".**

- Works for user A, not for B. Give B the rights of A. The language of A. The browser of A…
- Works locally, not on the server. Same version? Same data? Same environment variables? Same time zone?

Swap one property at a time. When the behaviour flips, you've found the property. If the number of differences is large, swap half at a time.

And for parts: replace the neighbour with something simple. Does the page work with fixed data instead of the API? Then the fault is behind the API. Does the API return the right thing in the terminal? Then it's before it. Each such cut is a question with two roughly equally likely answers, which is the best kind of question (module 11).

## When you already have a strong suspicion

Halving is optimal if all places are equally likely. If you deployed ten minutes ago and the errors began nine minutes ago, look there first. *Use what you know, but limit the bet*: fifteen minutes for the suspicion, then go back to the system.

## Summary

- 1,000 candidates, 10 tests, if there's one border and the test is reliable.
- Check both ends first; repeat tests for bugs that come and go.
- Ask in any chain: where is it still right?
- Reduce the example until nothing can be removed.
