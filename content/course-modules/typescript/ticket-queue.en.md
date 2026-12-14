A support desk tracks tickets with two enums: a numeric `Priority` and a string `Status`. `NEXT` lists the allowed status changes. Write:

- `label(ticket)`: `#4 [Critical] Plugin timeout (new)`: use the reverse mapping of `Priority` for the name;
- `queue(tickets)`: labels of the tickets that aren't resolved, the highest priority first, then by id;
- `move(ticket, to)`: a new ticket with the new status if `NEXT` allows it; otherwise throw `Error("#5: can't move from resolved to new")`;
- `parsePriority(text)`: the priority whose name matches the text, ignoring case (`"critical"` → `Priority.Critical`), or `undefined`. Careful: because of the reverse mapping, `Priority["2"]` is the string `"Normal"`, not a priority.

## Expected output

```text
3 High in-progress
[
  '#2 [Critical] Login fails (in-progress)',
  '#4 [Critical] Plugin timeout (new)',
  '#3 [Normal] Export is slow (new)',
  '#1 [Low] Typo on the invoice (new)'
]
#4 [Critical] Plugin timeout (in-progress) new
#5: can't move from resolved to new
[ 4, 3, undefined, undefined ]
```
