## Behaviour that depends on history

What does the button "Pay" do? It depends: a new order is charged, a paid one mustn't be charged again, a cancelled one can't be. When the answer to an event depends on what happened before, you have **states**.

A **finite state machine** consists of:

- a finite set of **states**: `new`, `paid`, `shipped`, `cancelled`
- a set of **events**: `pay`, `ship`, `cancel`
- a **transition function**: state × event → next state
- a start state, and perhaps final ones

## The transition table

| state ＼ event | pay | ship | cancel |
|---|---|---|---|
| **new** | paid | – | cancelled |
| **paid** | – | shipped | cancelled (refund) |
| **shipped** | – | – | – |
| **cancelled** | – | – | – |

A diagram of circles and arrows shows the normal path nicely. The *table* has another advantage: it has a cell for **every** combination. 4 × 3 = 12 questions, and the diagram answered only 4. What should happen on `pay` in state `paid`? Ignore it, or report an error? With networks that repeat messages, that's an everyday event and not an exotic one.

In code, the table can stay a table:

```js
const next = {
  new:       { pay: "paid", cancel: "cancelled" },
  paid:      { ship: "shipped", cancel: "cancelled" },
  shipped:   {},
  cancelled: {},
};

function transition(state, event) {
  const to = next[state][event];
  if (!to) throw new Error(`Can't ${event} an order that is ${state}`);
  return to;
}
```

The alternative is familiar: flags. `isPaid`, `isShipped`, `isCancelled`. Three booleans make 8 combinations, of which 4 make sense. What does "shipped and cancelled, not paid" mean? Nobody knows, and one day it's in the database.

## Questions to ask a machine

1. **Can every state be reached** from the start? If not, it's dead code.
2. **Can you get out** of every state that isn't final? If not, orders get stuck there. (A payment page that waits for an answer: what if none comes?)
3. **Which events are missing** in each state? Go through the empty cells.
4. **Is it deterministic?** One event, one next state. If "it depends", a condition is missing: a *guard* such as `cancel [not yet packed]`.
5. **What must never happen?** "Shipped without being paid." Follow the arrows: is there a path? That's how model checkers verify protocols: they walk through all reachable states.

Question 5 is an invariant over states. Once the machine is written as a table, the check takes a few lines of code (see the practice).

## States you don't see

Every asynchronous screen is a state machine, even if nobody has drawn it: `idle → loading → success | failure`, and from `failure` back to `loading`. Typical bugs are missing cells:

- the user clicks "Send" twice: event `submit` in state `loading`;
- an old answer arrives after a new request: event `result` for the wrong request;
- the component is closed before the answer comes: an event in a final state.

## Remembering more

A finite machine can't count without limit: it can't check that brackets are balanced to any depth, because it would need infinitely many states. (That's the pigeonhole principle: more depths than states.) That's why regular expressions, which are finite machines in disguise, can't parse HTML. Add a stack, and it works.

In practice, combine a small set of states with data: state `retrying` plus a counter `attempt`. A good division: what changes the *behaviour* is a state; what's only *shown* or counted is data.

## Machines side by side

A file upload has a state, and so does the connection. Don't multiply them into `uploadingOnline`, `uploadingOffline`, `pausedOnline`…; keep two small machines and say how they talk to each other. States multiply when you merge them and add when you separate them: 5 × 4 = 20 against 5 + 4 = 9.

## Summary

- If the reaction depends on history, name the states.
- The table shows the empty cells: double clicks, late answers, repeated messages.
- Check: reachable, no traps, deterministic, never the forbidden thing.
- One state variable instead of several flags.
