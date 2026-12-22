The machine is given as a table: `{ state: { event: nextState } }`. Write tools that check it.

- `run(machine, start, events)`: apply the events one after another. An event with no transition in the current state is **ignored**. Return the final state.
- `reachable(machine, start)`: a sorted array of all states that can be reached (including `start`).
- `traps(machine, start, finals)`: the reachable states that aren't in `finals` and from which **no** final state can be reached. Sorted.
- `path(machine, start, goal)`: a shortest list of events that leads from `start` to `goal`, or `null`. With several shortest lists, take the one found first by a breadth-first search in the order in which the events are written.

The last call checks a safety rule: can an order be shipped without being paid? Remove the state `paid` and see whether `shipped` is still reachable.

## Expected output

```text
shipped paid new
cancelled new paid refunding shipped
refunding
["pay","ship"] ["restore","pay","cancel"] null
safe
```
