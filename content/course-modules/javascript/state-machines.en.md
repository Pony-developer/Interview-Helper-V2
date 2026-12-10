A program often grows a set of booleans: `isLoading`, `isError`, `isOpen`, `isSaving`. Four of them give 16 combinations, of which perhaps five make sense. The other eleven are bugs waiting for their day.

A **finite state machine** says instead: *the thing is in exactly one state, and these are the permitted moves*.

```js
const door = {
  initial: "closed",
  states: {
    closed: { OPEN: "opened", LOCK: "locked" },
    opened: { CLOSE: "closed" },
    locked: { UNLOCK: "closed" },
  },
};
const next = (machine, state, event) => machine.states[state][event] ?? state;

let state = door.initial;
for (const event of ["LOCK", "OPEN", "UNLOCK", "OPEN"]) {
  state = next(door, state, event);
  console.log(event, "→", state);
}
// LOCK → locked, OPEN → locked, UNLOCK → closed, OPEN → opened
```

A locked door didn't open, and nobody wrote an `if` for that. Events not in the table are simply ignored.

## Where it helps

- Loading data: `idle → loading → success | failure`.
- A multi-step form, payment, registration.
- A media player, a game character, a traffic light.
- A network connection with reconnecting.

## What a real machine has in addition

| | What it is | Example |
| --- | --- | --- |
| Context | extra data | the number of attempts |
| Guard | a condition of a move | "retry if attempts < 3" |
| Action | what to do on a move | send a request, start a timer |

The library **XState** offers all that, and draws a diagram too. For a small task the object above is enough.

## How to design one

1. Write out the **states**, in words of the user, not of the code: "waiting for payment", not `flag2`.
2. Write out the **events**: what can happen.
3. Fill in the table "state × event". An empty cell is a question: what if the user clicks "Pay" twice?

Half of the benefit comes at step three, before a single line has been written.
