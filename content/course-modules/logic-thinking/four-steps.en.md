## What to do when you don't know what to do

Routine tasks have a method. A **problem** is a task for which you don't have one yet. The mathematician George Pólya described in *How to Solve It* (1945) how people work on such things, in four steps. They fit programming so well that most interview guides repeat them without knowing the source.

1. **Understand** the problem.
2. **Make a plan.**
3. **Carry it out.**
4. **Look back.**

Beginners spend nearly all their time on step 3. Experienced people spend most of it on 1 and 2, and it looks as if they were slower, until they're done.

## 1. Understand

Questions to answer before any code:

- What is **given**? In what form, how big, can it be empty, can it be wrong?
- What is **wanted**? One answer or all? Any or the best? What if there's none?
- What are the **conditions**? Is one of them unnecessary? Do any contradict each other?
- Can you **restate** it in your own words? In one sentence?
- Can you solve a **small example by hand**? Do it, with a real input. If you can't do it on paper, you can't write it.

Example: *"Find the duplicate in a list."* One or several duplicates? Return the value or the position? The first repeated one, by which position? May the list be changed? How large is it? Each answer changes the solution. An interviewer usually leaves these questions open *on purpose*.

## 2. Plan

The heuristics that help most often:

| Ask | Example |
|---|---|
| Have I seen something **similar**? | "shortest chain of words" is a shortest path |
| Can I solve a **simpler** version? | drop a condition, take n = 1, 2, 3, a sorted input |
| Can I solve a **part** of it? | first find the length, then the thing itself |
| Can I go **backwards** from the goal? | the last step must have been… |
| What would I do by **brute force**? | then: what does it do twice? |
| Can I **represent** it differently? | a drawing, a table, a graph, a formula |
| Is there something that **never changes**? | invariants, parity |

A plan is a sequence of steps you *believe* you can do. Say it aloud, or write it as comments, before you program it. If you can't explain it in four sentences, it isn't a plan yet.

## 3. Carry out

- Keep the plan visible, and check each step before going on.
- Work in small pieces that can be run.
- If the plan turns out to be wrong, go back to step 2 *consciously*. The most expensive habit is to keep patching a plan that you already know is broken.

## 4. Look back

The step everybody skips, although it costs five minutes and is where learning happens:

- Does the result make sense? Units, size, special cases.
- Can I check it in another way?
- Is there a simpler solution now that I understand the problem?
- **What was the key idea, in one sentence?** Write it down. That's what you'll recognise next time.

## An example, all the way

> A list contains the numbers 0 … n with one missing. Which?

**Understand.** n + 1 numbers, one is missing, so the length is n. Any order. Example: [3, 0, 1] → 2.

**Plan.** Brute force: for each number, search the list. n² steps; it searches again and again. A set remembers: n steps, n memory. Do we need to remember *which* we've seen? What stays the same whatever the order? The **sum**. All numbers together make n(n + 1)/2; the difference is the missing one.

**Carry out.**

```js
const missing = (a) => (a.length * (a.length + 1)) / 2 - a.reduce((s, x) => s + x, 0);
```

**Look back.** [3, 0, 1]: 6 − 4 = 2 ✓. [0]: 1 − 0 = 1 ✓. []: 0 ✓ (n = 0, and 0 is missing). Could it overflow? With huge n, use xor instead of a sum. The key idea: *compare a summary of what should be there with the summary of what is there.* That's a checksum, and it works for many other problems.

## When you're stuck

1. Solve a concrete example by hand and **watch yourself**. What did you do? Often it's a better algorithm than the one you were trying to invent.
2. Read the conditions again. Which haven't you used yet? It's there for a reason.
3. Change the problem: remove a condition, solve that, put the condition back.
4. Explain it to someone, or to a rubber duck. Speaking forces the vague parts to become sentences.
5. Take a break. That's not a joke: a rest really does help to drop a wrong direction.

## Summary

- Understand, plan, carry out, look back; most time belongs to the first two.
- Do a small example by hand before anything else.
- Unused conditions are hints.
- Finish with the key idea in one sentence.
