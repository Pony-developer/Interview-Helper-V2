The settings of a CRM grid are a nested object. The types `Paths<T>` (every dotted path, like `"grid.columns.email"`) and `PathValue<T, P>` (the type at that path) are already written, so `getPath(settings, "grid.pageSiz")` and `setPath(settings, "grid.pageSize", "50")` don't compile. Implement:

- `getPath(obj, path)`: the value at a dotted path;
- `setPath(obj, path, value)`: a **new** object with that value set. Don't change `obj`; copy only the objects along the path and share the rest (so `next.theme === settings.theme`);
- `leafPaths(obj)`: the dotted paths of all leaves (values that aren't plain objects), in property order;
- `prepend(head, items)`: a new tuple with `head` in front, typed `[H, ...T]`;
- `tail(items)`: the tuple without its first element.

Inside the functions you'll need a cast or two: the generic types describe the result, but `path.split(".")` only gives you `string[]`.

## Expected output

```text
light
{ name: true, email: true }
50 25
true false
{ name: true, email: false }
[
  'theme.mode',
  'theme.accent',
  'grid.pageSize',
  'grid.columns.name',
  'grid.columns.email',
  'locale'
]
[ 'A-1', 25, true ] [ 25, true ]
```
