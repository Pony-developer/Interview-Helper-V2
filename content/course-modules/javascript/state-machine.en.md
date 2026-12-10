Write `createMachine({ initial, context, states })`. A state is an object "event → move", and a move is a name of a state, or `{ to, guard, action }`:

- `guard(context, event)` forbids the move if it returns something falsy;
- `action(context, event)` returns a **patch** for the context, which is merged in.

The machine has `state`, `context`, `can(type)` (is the move possible now?) and `send(event)`, where the event is a string or an object with `type`. `send` returns `true` if the move took place. A listener added through `onChange(fn)` is called as `fn(to, from)`.

## Expected output

```text
false locked
false locked
  locked -> open
true open
true false
  open -> open
  open -> locked
{ coins: 21, passed: 1 }
  locked -> broken
false broken
```
