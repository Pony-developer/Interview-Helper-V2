## Things connected with things

A **relation** on a set says which pairs are connected: *follows*, *depends on*, *is a parent of*, *equals*, *≤*. Formally it's a set of pairs. In a database it's a table with two foreign keys, in a program a graph, in logic a predicate with two arguments.

## Properties to check

| Property | Formula | Has it | Doesn't have it |
|---|---|---|---|
| reflexive | ∀x R(x, x) | ≤, = | <, "is a parent of" |
| symmetric | ∀x ∀y (R(x, y) → R(y, x)) | "is married to" | "follows" on a social network |
| antisymmetric | ∀x ∀y (R(x, y) ∧ R(y, x) → x = y) | ≤, "is a subset of" | "is a colleague of" |
| transitive | ∀x ∀y ∀z (R(x, y) ∧ R(y, z) → R(x, z)) | <, "is an ancestor of" | "is a friend of" |

Each of them is a requirement that's rarely written down. When you design "users can block each other" ask: is blocking symmetric? If Ann blocks Bob, does Bob still see Ann? In "teams can contain teams": is membership transitive? Does a member of a sub-team have the rights of the whole team? These questions sound pedantic, and every one of them is a real decision.

Note that antisymmetric isn't the opposite of symmetric: "=" is both.

## Equivalence relations

Reflexive + symmetric + transitive = an **equivalence relation**: "is the same as, in some respect". Has the same remainder, lives in the same city, has the same normalised email.

An equivalence relation splits the set into **classes** with no overlap and nothing left out. That's exactly what `GROUP BY` does, and you can only group by an equivalence relation.

Similarity isn't one. "Two names are the same if they differ by at most one letter" is reflexive and symmetric but not transitive: *cat ~ cot ~ dot*, yet cat and dot differ by two. If you merge duplicates that way, a chain of small steps can join completely different records. Whenever you hear "group similar items", ask what to do about chains.

It also explains the contract for `equals` in Java and C#: it must be reflexive, symmetric and transitive, and equal objects must have equal hash codes. If it isn't, a hash table loses your objects.

## Orders

Reflexive + antisymmetric + transitive = a **partial order**. "Partial", because two elements may be incomparable: neither of the sets {1, 2} and {2, 3} is a subset of the other. If any two elements can be compared, the order is **total**.

- **Comparators** for sorting must describe a consistent order. `(a, b) => a > b` in JavaScript returns a boolean and never says "less"; `() => Math.random() - 0.5` isn't an order at all. The result of sorting with such a comparator is undefined.
- **Dependencies** (tasks, packages, build steps) form a partial order if there are no cycles. A **topological sort** turns it into a total one: a list where everything comes after what it needs. Where the partial order leaves freedom, work can be done in parallel.
- **Versions**: 1.9 < 1.10 numerically, but not as strings. Which order do you want?

A cycle A → B → C → A is a sign that a relation which should be an order isn't one: a deadlock, a circular import, a spreadsheet error.

## Transitive closure

Given "depends directly on", the **transitive closure** is "depends directly or indirectly on". To compute it, follow the arrows until nothing new appears:

```js
function reachable(start, next) {
  const seen = new Set();
  const stack = [start];
  while (stack.length) {
    for (const y of next(stack.pop()) ?? []) {
      if (!seen.has(y)) { seen.add(y); stack.push(y); }
    }
  }
  return seen;
}
```

The set `seen` does two jobs. It's the result, and it guarantees that the loop ends even if there's a cycle. In SQL it's a recursive query with `UNION`, which drops duplicates for the same reason.

"What breaks if I change this module?" is the closure of the *reversed* relation. Many questions in architecture are closures: who can reach this data, which services does an outage affect, which roles does a role include.

## Summary

- Ask of each relation: reflexive? symmetric? transitive? Each answer is a requirement.
- Only an equivalence relation gives clean groups; similarity isn't one.
- Dependencies are a partial order as long as there are no cycles.
- "Directly or indirectly" is the transitive closure.
