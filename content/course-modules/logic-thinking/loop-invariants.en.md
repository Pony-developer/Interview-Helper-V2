## What stays true while everything changes

A loop changes its variables all the time. To understand it, look for what does **not** change: a statement that's true before the first round and after every round. This is a **loop invariant**.

```js
let sum = 0;
let i = 0;
// invariant: sum is the sum of a[0..i)
while (i < a.length) {
  sum += a[i];
  i++;
}
// sum is the sum of a[0..a.length): the whole array
```

(a[0..i) are the elements from index 0 up to, but not including, i.)

Three checks, and the loop is proved:

1. **Initialisation.** Before the loop: i = 0, and the sum of no elements is 0. ✓
2. **Maintenance.** If it holds before a round, it holds after it: we add a[i] and move i one further. ✓
3. **Conclusion.** The loop ends when i = a.length. Invariant + end condition give the result. ✓

It's induction, with rounds in place of numbers. (A fourth check, that the loop ends at all, comes in the next lecture.)

Inside the body the invariant may be broken for a moment: after `sum += a[i]` and before `i++` it's false. What counts is the moment when the condition is checked.

## Finding the invariant

Good invariants usually say: **"the part I've already seen is finished, in the sense that…"**

| Loop | Invariant |
|---|---|
| maximum | m is the largest element of a[0..i) |
| remove duplicates | out contains each value of a[0..i) exactly once |
| insertion sort | a[0..i) is sorted |
| reverse in place | the parts outside [l, r] are already swapped; inside is unchanged |
| two pointers on a sorted array | no solution uses an element outside [l, r] |

The recipe: take the postcondition and **replace the end by a variable**. "sum of a[0..n)" becomes "sum of a[0..i)".

An invariant that's true but useless: "i ≥ 0". One that's too strong: "sum is the sum of the whole array", false until the end. You need one that's strong enough to give the result, and weak enough to be true from the beginning.

## Binary search, derived

Most programmers get binary search wrong at the first attempt. With an invariant, there's nothing to guess.

Task: the first index at which `a[i] >= x` (a sorted; a.length if there's none).

Invariant: **everything before lo is < x; everything from hi on is ≥ x.**

```js
let lo = 0, hi = a.length;           // both parts are empty: true
while (lo < hi) {
  const mid = (lo + hi) >> 1;        // lo <= mid < hi
  if (a[mid] < x) lo = mid + 1;      // mid and everything before it is < x
  else hi = mid;                     // mid and everything after it is >= x
}
return lo;                           // lo === hi: the border itself
```

Each question answers itself:

- *`lo = mid` or `mid + 1`?* If a[mid] < x, then mid belongs to the left part, so lo must be past it: mid + 1.
- *`hi = mid` or `mid - 1`?* If a[mid] ≥ x, then mid belongs to the right part, which starts at hi: hi = mid.
- *`<` or `<=`?* The unknown part is [lo, hi). It's empty when lo = hi.

Any other combination breaks one of the sentences, and you can say which.

## Partitioning

> Move all negative numbers to the front.

Invariant: a[0..k) are negative, a[k..i) aren't, a[i..n) haven't been seen.

```js
let k = 0;
for (let i = 0; i < a.length; i++) {
  if (a[i] < 0) {
    [a[k], a[i]] = [a[i], a[k]];
    k++;
  }
}
```

Drawing the picture — three zones with two borders — is the fastest way to write such code. The Dutch national flag problem (three colours) is the same picture with one border more.

## Invariants beyond loops

The idea works wherever something changes in steps:

- **Class invariants:** "balance ≥ 0", "size equals the number of nodes". True after the constructor, and every public method keeps them.
- **Database constraints:** true before and after every transaction.
- **Puzzles.** Remove two opposite corners from a chessboard. Can 31 dominoes cover the remaining 62 squares? Each domino covers one black and one white square, so "covered black = covered white" is invariant. The two corners have the same colour, leaving 32 and 30. Impossible, without trying a single layout.
- **Systems:** "every accepted order is in the database or in the queue." Ask at each line: what if the process dies *here*?

When something seems impossible to reach, look for an invariant. When a design must never do something, *make* an invariant, and check that each operation keeps it.

## Summary

- True before, kept by every round; together with the end condition it gives the result.
- Usually: "the part already processed is right".
- Write the invariant first, and the edges (`<`, `+ 1`) follow from it.
- Invariants prove impossibility as well.
