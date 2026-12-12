Write `createSelector(...inputs, compute)`, like `reselect`: the inputs take the state and pick parts of it; `compute` gets those parts. `compute` runs again only when at least one part changed (compare with `===`), otherwise the **same** result object is returned. Add `selector.recomputations()`.

Then build selectors for a shop: the visible products (filtered by the search), and the total of the cart built on top of the first.

## Expected output

```text
[ 'tea', 'green tea' ] 130
true 1 1
[ 'cake' ] 2
190 2 2
```
