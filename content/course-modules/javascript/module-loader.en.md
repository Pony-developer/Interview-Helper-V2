Feel how CommonJS works inside. `createRequire(files)` gets an object "name → function `(module, exports, require)`" and returns a function `require(name)`:

- it creates `module = { exports: {} }`, runs the function and returns `module.exports`;
- each module runs **only once**; later calls give the cached result;
- put the module into the cache **before** running it, so that circular imports get a half-filled object instead of endless recursion;
- an unknown name throws `Error("Cannot find module 'x'")`.

## Expected output

```text
counter runs
2
{ early: 1, seenByA: 'b', late: 2 } { name: 'b', sawLate: undefined, sawEarly: 1 }
Cannot find module 'nope'
```
