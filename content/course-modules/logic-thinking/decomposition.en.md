## Breaking a problem into problems

Nobody can think about "build an online shop". Everybody can think about "is this coupon still valid?". Decomposition is the way from the first to the second.

A good division has three properties:

1. **Each part can be understood on its own.** You can say what it does without explaining the others.
2. **The parts are really simpler.** "Prepare", "do the work", "finish" isn't a decomposition.
3. **They fit together.** The outputs of one are the inputs of another, and nothing is left over.

## Ways to cut

**By steps** (a pipeline). Read → check → transform → write. Each step's output is the next step's input. Natural for data processing.

**By cases.** Card, invoice, voucher. Cover all, without overlap; see decision tables.

**By data.** Split the input into halves, chunks or users, solve for each and combine. Works if the parts are independent and combining is easy.

**By layers.** What the user sees, what the rules say, how it's stored. A change in one shouldn't reach the others.

**By unknowns.** What do we not know how to do? Isolate it, and try it first. The rest is work, not risk.

A cut is good where **few things cross it**. If two parts have to exchange ten values and call each other back and forth, the cut goes through the middle of something.

## Top-down: wishful programming

Write the solution as if the hard parts existed already:

```js
function report(orders) {
  const recent = orders.filter(isFromLastMonth);
  const byCustomer = groupBy(recent, (o) => o.customerId);
  const totals = mapValues(byCustomer, sumOfAmounts);
  return topEntries(totals, 10);
}
```

None of the helpers exists yet. But the plan can already be read and criticised, and each helper is a small problem with a clear contract. Then do the same for the helpers.

**Bottom-up** is the opposite: build small reliable pieces and see what can be made of them. Good when you don't yet know the domain. In reality you alternate: from the top for the structure, from the bottom for the parts you're unsure of.

## A thin slice first

Suppose there are five parts in a row. If you finish them one at a time, you learn on the last day whether they fit together. Better: build the **thinnest version that goes through all five**: one product, one payment method, no design. It's ugly, but it answers the biggest question first, and each later improvement can be seen at once.

The two divisions of the same work:

| By layer | By slice |
|---|---|
| the whole database, then the whole API, then the whole interface | "show one product", then "add to cart", then "pay" |
| nothing works until the end | something works after each step |

## Dependencies give the order

List the parts with arrows "needs". Then:

- parts without incoming arrows can be started right now, in parallel;
- the longest chain (the **critical path**) says how long it takes at least, however many people there are;
- a cycle says that the cut is wrong.

> Five tasks: schema (2 days), API (3, needs the schema), UI (4, needs only the design), design (1), tests (1, needs API and UI). How long, with enough people?

schema → API → tests: 2 + 3 + 1 = 6. design → UI → tests: 1 + 4 + 1 = 6. So six days, not eleven; and a third developer doesn't help.

## Separate what from how, policy from mechanism

*Who gets a reminder* is a rule that changes every month. *Sending a reminder* is a mechanism that changes every few years. Mixed in one function, each change to one risks the other. Many "complicated" functions are two simple ones, interwoven.

The same with pure and impure: **calculate first, then act**.

```js
const reminders = decideReminders(users, now);   // pure: can be tested with a table
for (const r of reminders) await send(r);        // effects: trivial
```

## When have you cut enough?

When a part can be described in one sentence without "and", tested without starting the others, and written in one sitting. Beyond that, more cutting makes it worse: twelve functions with three lines each, and the reader has to jump all the time. The purpose is to keep in your head only a little at once, and jumping costs memory too.

## Summary

- Cut where little crosses the border.
- Write the top level as if the parts existed.
- Try the most uncertain part first, and a thin slice through everything early.
- Decide in pure functions, act at the edge.
