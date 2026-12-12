Write the class `Hooks` with three kinds of hook. `add(name, kind)` declares a hook (`"waterfall"`, `"parallel"` or `"bail"`) and returns `this`; `tap(name, plugin, fn)` adds a handler. Calling:

- `waterfall(name, value)`: each handler gets the result of the previous one; `undefined` from a handler means "no change";
- `parallel(name, ...args)`: calls all handlers and returns nothing;
- `bail(name, ...args)`: returns the first result that isn't `undefined`, without calling the rest.

Calling an undeclared hook, or calling it as the wrong kind, throws `Error("Hook x is not y")`. `list(name)` gives the names of the plugins in order.

## Expected output

```text
HI 🙂
saved 7
words 3
file ./util | package react
[ 'emoji', 'noop', 'shout' ]
Hook render is not bail
Hook missing is not waterfall
```
