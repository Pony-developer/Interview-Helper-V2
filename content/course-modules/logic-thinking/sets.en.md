## Collections without order or repetition

A **set** is a collection where only membership matters: an element is in it or not. {1, 2, 3}, {3, 1, 2} and {1, 1, 2, 3} are the same set.

| Notation | Meaning | In JavaScript |
|---|---|---|
| x ∈ A | x is an element of A | `A.has(x)` |
| A ⊆ B | every element of A is in B | `A.isSubsetOf(B)` |
| A ∪ B | union: in A or B | `A.union(B)` |
| A ∩ B | intersection: in both | `A.intersection(B)` |
| A \ B | difference: in A, not in B | `A.difference(B)` |
| A △ B | in exactly one of them | `A.symmetricDifference(B)` |
| ∅ | the empty set | `new Set()` |
| \|A\| | number of elements | `A.size` |

(The methods on the right are part of ES2025.)

## Sets are logic

Each operation is a connective, applied to membership:

- x ∈ A ∪ B ⟺ x ∈ A **∨** x ∈ B
- x ∈ A ∩ B ⟺ x ∈ A **∧** x ∈ B
- x ∈ A \ B ⟺ x ∈ A ∧ **¬** x ∈ B
- A ⊆ B ⟺ ∀x (x ∈ A **→** x ∈ B)
- A = B ⟺ ∀x (x ∈ A **↔** x ∈ B)

So every law you know works here without new proof. De Morgan: what's outside A ∪ B is outside A **and** outside B. Distributivity: A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C). To prove two sets equal, show that each is a subset of the other.

And the empty set is a subset of every set: "every element of ∅ is in B" is vacuously true.

## Venn diagrams

Two circles divide the plane into 4 regions, three circles into 8: one for each row of a truth table. Shading a set means marking the true rows.

A Venn diagram is a good tool for *joins*:

| Join | Rows that survive |
|---|---|
| inner | A ∩ B |
| left | A |
| left, where the right side is null | A \ B |
| full | A ∪ B |

(Only approximately: a join also multiplies rows when keys repeat, and circles can't show that.)

## Thinking in sets instead of loops

"Send a reminder to subscribers who haven't opened the letter, except those who have complained":

```js
const targets = subscribed.difference(opened).difference(complained);
```

The nested loop says *how*, this says *what*. Many tasks turn out to be one line of set algebra:

| Task | Sets |
|---|---|
| What changed between two versions? | added = new \ old, removed = old \ new, kept = old ∩ new |
| Which permissions are missing? | required \ granted |
| Are the two groups disjoint? | A ∩ B = ∅ |
| Has everybody answered? | invited ⊆ answered |

The first one is the core of every synchronisation: a virtual DOM, Terraform's plan, a package manager. When you see "compare and update", compute these three sets first.

## Counting

|A ∪ B| = |A| + |B| − |A ∩ B|

You subtract the overlap because it was counted twice. That's the **inclusion–exclusion** principle. Of 100 requests, 30 were slow and 20 failed. How many had a problem? Between 30 and 50; you can't tell without knowing the overlap. If a report adds the two up to 50, ask about it.

The number of subsets of a set with n elements is 2ⁿ: each element is in or out. It's the number of rows of a truth table once more, and it explains why "try all combinations" stops working at about 25–30 elements.

## Product and pairs

A × B is the set of all pairs (a, b). |A × B| = |A| · |B|. A test matrix with 4 browsers, 3 systems and 5 languages has 60 cells. The *product* is what makes test plans explode, and what a `CROSS JOIN` returns.

## A paradox

Can a set contain itself? Let R be the set of all sets that don't contain themselves. Does R contain R? If yes, then by definition no; if no, then yes. Bertrand Russell found this in 1901 and shook the foundations of mathematics. The repair was to forbid such unlimited definitions. Types in programming languages descend directly from it: they make sure that a thing and a collection of such things are of different kinds.

## Summary

- Sets are logic applied to membership; all the laws carry over.
- old \ new, new \ old, old ∩ new: the skeleton of every synchronisation.
- Overlaps are counted twice; subsets number 2ⁿ, pairs |A|·|B|.
