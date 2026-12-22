## When the previous one isn't enough

In ordinary induction, n + 1 leans on n. Sometimes the smaller case isn't the *previous* one, but any smaller one:

> Every whole number n ≥ 2 is a product of primes.

If n is prime, we're done. Otherwise n = a·b with 2 ≤ a, b < n. We need the claim for a and b, not for n − 1.

**Strong induction** allows that: to prove P(n), you may assume P(k) for **all** k < n. Then a and b are products of primes, and so is n. ∎

No separate step from n to n + 1, and often no separate base case: for the smallest n there's nothing to assume, so it has to be proved outright.

## Divide and conquer

Strong induction is the natural proof for algorithms that split the input:

```js
function mergeSort(a) {
  if (a.length < 2) return a;
  const mid = a.length >> 1;
  return merge(mergeSort(a.slice(0, mid)), mergeSort(a.slice(mid)));
}
```

Claim: `mergeSort(a)` returns the elements of a in sorted order.

- Lists with 0 or 1 elements are sorted. ✓
- Otherwise both halves are **shorter than a**, so by the hypothesis they come back sorted. `merge` joins two sorted lists into one sorted list with the same elements. ✓

Two conditions made it work. The halves must be *really* shorter: with length 2, `mid` is 1, giving 1 and 1. Good. If a split could return the entire list, the recursion would never end and the proof would break in the same place. And `merge` needs its own proof, which is a separate, smaller job.

## Structural induction

Lists, trees, JSON, syntax trees and nested comments are built by rules:

- a tree is empty, **or** a node with a left tree and a right tree.

To prove a claim about all trees, prove it for the empty one, and for a node *assuming it for both subtrees*. The proof has the same form as the type, and so does the code:

```js
const height = (t) => (t === null ? 0 : 1 + Math.max(height(t.left), height(t.right)));
```

One case in the type, one branch in the function, one case in the proof. If a function on a recursive type has more branches than the type has variants, ask why.

> A binary tree with height h has at most 2ʰ − 1 nodes.

- Empty: height 0, 2⁰ − 1 = 0 nodes. ✓
- A node with subtrees of height ≤ h − 1: at most 1 + 2(2ʰ⁻¹ − 1) = 2ʰ − 1. ✓

Read the other way round, a tree with n nodes has a height of at least log₂(n + 1). A search tree can't do better than logarithmic.

## Strengthening the claim

A strange thing happens regularly: a claim is true, but induction fails, and proving **more** is easier.

> Checking that a binary search tree is valid: "each left child is smaller and each right child is larger than its parent."

```js
const ok = (t) => !t || ((!t.left || t.left.v < t.v) && (!t.right || t.right.v > t.v) && ok(t.left) && ok(t.right));
```

It accepts the wrong tree 5 → (3 → (null, **9**), 8): 9 is greater than its parent 3, but it's in the left subtree of 5. The children pass, and the whole isn't a search tree. The recursive calls know too little about the world above them.

The stronger claim: *all values of the subtree lie between lo and hi*. Pass the bounds down:

```js
const ok = (t, lo = -Infinity, hi = Infinity) =>
  !t || (lo < t.v && t.v < hi && ok(t.left, lo, t.v) && ok(t.right, t.v, hi));
```

A stronger claim gives a stronger hypothesis for the smaller parts. So when a recursion "almost works", ask: **what else would the smaller call have to know, or return?** Adding a parameter or returning a pair is strengthening the induction. Interviewers love tasks in which this is the entire trick.

## Induction and well-foundedness

What do all these forms share? You always go down to something smaller, and **going down can't last for ever**. Natural numbers have no infinite descent; neither do finite trees. That's also the way to prove that a program stops, as the next module shows.

## Summary

- Strong induction: assume the claim for everything smaller.
- The proof follows the shape of the data: one case per variant.
- If the induction fails, try to prove more: extra parameters, a richer result.
