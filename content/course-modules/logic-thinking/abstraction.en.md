## Leaving out on purpose

A metro map shows neither distances nor streets, and that's why it's useful. **Abstraction** means leaving out what doesn't matter for the question. "What doesn't matter" depends on the question: for a walk, the metro map is useless.

In a program, an abstraction is a name with a promise. `sort(list)` hides an algorithm; `repository.find(id)` hides a database. You gain the freedom not to think about what's behind it.

## Seeing the same shape

Strip these tasks of their stories:

- the cheapest flight connection from Kyiv to Lisbon;
- the fewest edits to turn one word into another;
- the quickest way to solve a sliding puzzle;
- a build that recompiles as little as possible;

and what remains is: *states, allowed steps with a cost, a start, a goal*. A shortest path in a graph. Whoever sees that has solved all four, because the algorithm exists already.

A small dictionary of shapes:

| The story says | Think of |
|---|---|
| connected, reachable, depends on | graph |
| in which order, prerequisites | topological sort |
| the most / fewest steps | shortest path, BFS |
| the best choice under a limit | dynamic programming, knapsack |
| overlapping times | intervals, sort by start or end |
| the k largest | heap |
| nested, matching pairs | stack |
| have I seen this before? | set, map |
| the smallest value for which it works | binary search on the answer |
| all possibilities | backtracking |

The way to such recognition: after each solved problem, ask *what did the story hide?*

## Analogies: useful and dangerous

"An index is like the index of a book." An analogy carries structure from a known thing to a new one: you look up a term, you get page numbers, you don't read the book. It also carries things that are **wrong**: a book's index is never updated while you read.

When you use an analogy, ask:

1. What corresponds to what?
2. Where does it break?
3. Am I using it to *explain*, or as if it were a *proof*? "Software is like building a house, so we need a complete plan first" proves nothing. In software the walls can be moved.

## Generalising: when?

You have written the same thing for products and for customers. Should you make a general one?

**For:** one place to correct, one name.
**Against:** the two may be similar by accident. If they change for different reasons, the common function will collect flags (`isCustomer`, `skipCheck`, …), until it's harder than both together.

A sober rule: **wait for the third case.** With two, you see what's alike; only with three do you see what *varies*. Duplication is cheaper than the wrong abstraction, because duplication is easy to see and to remove.

Another test: can you **name** it without "and", "or", "manager" and "helper"? If there's no name, there's perhaps no concept.

## Levels

> The user pays. → A payment is created, checked and sent to the provider. → An HTTP POST with an idempotency key. → TCP segments. → Voltage changes.

Each is a true description of the same event. Explanations become confusing when they jump between levels:

```js
function checkout(cart) {
  const order = createOrder(cart);
  const fd = new FormData(); fd.append("amt", (order.total * 100).toFixed(0));   // three floors down
  notifyCustomer(order);
}
```

Keep a function on **one level**. The same holds for a talk or a bug report. To get an overview, go up ("what is this for?"). To get unstuck, go down ("give me an example").

## Every abstraction leaks

`fetch` looks like a function call, but it can take 30 seconds and fail half-way. An ORM looks like a list, but `for (const o of orders) o.customer.name` can send 500 queries. An abstraction saves you work, not knowledge. You need to know **one level below** the one you work at: enough to recognise when it lets you down.

When something behaves strangely, go one floor down and look: the SQL that was really sent, the request in the network panel, the bytes in the file.

## Summary

- Abstraction is leaving out what the question doesn't need.
- Strip the story; look for a known shape.
- An analogy explains, but doesn't prove. Ask where it breaks.
- Generalise at the third case, stay on one level, and know the level below.
