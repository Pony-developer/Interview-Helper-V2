Write `createContainer()` with the methods:

- `register(name, factory, { lifetime = "singleton" } = {})`: `factory(container)` builds the service; `lifetime` is `"singleton"` (built once) or `"transient"` (built on every `get`); registering a name again replaces it and forgets its instance;
- `get(name)`: an unknown name throws `Error("Unknown service: x")`; a cycle throws `Error("Cycle: a -> b -> a")`;
- `createScope()`: a child container that sees the parent's services but may override them; overrides don't affect the parent.

## Expected output

```text
GET /api/users true built: 1
true
FAKE /users | GET /api/users | /api
Cycle: a -> b -> a
Unknown service: nope
```
