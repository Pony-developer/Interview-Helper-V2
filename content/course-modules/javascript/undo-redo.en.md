Write `createHistory()` with the methods:

- `run({ do, undo })` executes a command and puts it into the history;
- `undo()` and `redo()` return `true` if there was something to do, otherwise `false`;
- a new command after `undo` erases everything that could have been redone;
- a command that throws inside `do` isn't added, and the error goes further.

## Expected output

```text
Hello, world
true Hello
true Hello, world
Hello! false
boom
true true false ""
```
