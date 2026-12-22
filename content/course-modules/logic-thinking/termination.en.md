## Will it ever stop?

A loop with a correct invariant can still run for ever. To prove that it stops, find a **variant**, a quantity that

1. is a whole number and can't go below some limit (usually 0), and
2. gets **strictly smaller** in each round.

You can't walk down a staircase for ever if it has a floor.

| Loop | Variant |
|---|---|
| `for (i = 0; i < n; i++)` | n − i |
| binary search | hi − lo |
| `while (queue.length)` when each element is added once at most | elements not yet seen |
| recursion on a tree | the size of the subtree |
| Euclid: `while (b) [a, b] = [b, a % b]` | b |

## A classic infinite loop

```js
let lo = 0, hi = a.length - 1;
while (lo < hi) {
  const mid = (lo + hi) >> 1;
  if (a[mid] <= x) lo = mid;      // ←
  else hi = mid - 1;
}
```

Take lo = 3, hi = 4: mid = 3, and if a[3] ≤ x, then lo = 3 again. hi − lo hasn't shrunk, and nothing will ever change. The invariant is fine; the variant isn't. The cure: round up, `mid = (lo + hi + 1) >> 1`, and both branches shrink the range.

It passes most tests, as many inputs never reach that state. Asking "what gets smaller in *each* branch?" finds it on paper.

## Other loops that don't end

- **Progress in only one branch.** `continue` before `i++` in a `while` loop.
- **Floating point.** `for (let x = 0; x !== 1; x += 0.1)` never meets 1 exactly: ten times 0.1 gives 0.9999999999999999. Count with integers, and compare with `<`.
- **Work that creates work.** A graph search without a `seen` set on a cycle. A retry that puts the failing message back into the queue. An effect that updates the state that triggers it.
- **Waiting for something that won't happen.** No variant at all: only a timeout helps.

For servers the goal isn't to stop but to **make progress**: each request gets an answer in the end. Two ways to fail at that: *deadlock* (all wait for each other) and *livelock* (all are busy, politely stepping aside for ever). Retries with a limit and a growing pause are a variant added by hand.

## When we can't tell

```js
function collatz(n) {
  while (n !== 1) n = n % 2 === 0 ? n / 2 : 3 * n + 1;
}
```

Does it stop for every n ≥ 1? It's been checked beyond 10²⁰, and nobody has proved it. The value goes up and down, and no one has found a variant.

It's even worse in general: there's no program that decides, for every program and every input, whether it stops. This is the **halting problem**, and the proof is a beautiful contradiction. Suppose `halts(f, x)` always answers correctly. Write:

```js
function trouble(f) {
  if (halts(f, f)) while (true) {}
  // otherwise stop
}
```

Does `trouble(trouble)` stop? If it does, `halts` said "stops", so it loops. If it doesn't, `halts` said "loops", so it stops. Contradiction; `halts` can't exist.

This isn't only philosophy. It means that no tool can find all bugs of some kind and never raise a false alarm. Linters, type checkers and virus scanners have to choose: miss something, or warn too often. A type system that rejects a correct program isn't broken. It has chosen safety.

And it says nothing against *particular* programs. For the loops you write, a variant is nearly always easy to find. If you can't find it, that's a message.

## Complexity from the variant

The variant often gives you the running time too. If it starts at n and falls by 1: n rounds. If it's halved: log₂ n rounds. If the variant is "pairs not yet looked at": n². Correctness, termination and speed are three answers to one question: *what changes in each round?*

## Summary

- Termination: a whole number with a floor that falls in every round, in every branch.
- Suspects: `lo = mid`, floating point, work that creates work.
- In general undecidable; for your own loop, find the variant or add a limit.
