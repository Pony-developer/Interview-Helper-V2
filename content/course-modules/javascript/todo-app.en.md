Write the class `TodoApp(storage)`, the logic of an application with no screen. `storage` has `load()` (a string or `null`) and `save(string)`.

- `add(text)` (trimmed; empty text throws `Error("empty")`), `toggle(id)`, `remove(id)` (an unknown id throws `Error("not found")`). Every one saves the list as JSON. Ids are numbers from 1, and the id of a deleted task isn't used again;
- `undo()` returns `false` if there is nothing to undo;
- `view(filter)`, where the filter is `"all"`, `"active"` or `"done"`: an array of strings such as `"[x] 1 Text"`;
- the constructor restores the list; damaged data gives an empty list;
- `subscribe(fn)` calls `fn(app)` after every change and returns an unsubscribe function.

## Expected output

```text
[ '[x] 1 Learn JS', '[ ] 2 Build a project' ]
[ '[ ] 2 Build a project' ] [ '[x] 1 Learn JS' ] 2
[ '[x] 1 Learn JS' ] true 2
[ '[ ] 3 Rest' ] 1
empty
not found
[ '[x] 1 Learn JS', '[ ] 3 Rest' ]
[] false
```
