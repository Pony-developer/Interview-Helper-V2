Two frequent tasks:

- `flat(array, depth = 1)`, like the built-in one, but without it;
- `buildTree(rows)`: from a flat list `{ id, parent, name }` (a database table) build a tree of `{ id, name, children }`; roots have `parent: null`. A row may come **before** its parent. Do it in O(n).

## Expected output

```text
[ 1, 2, [ 3, [ 4 ] ] ]
[ 1, 2, 3, 4 ] [ [ 1 ], [] ]
tech
  phones
    cases
books
```
