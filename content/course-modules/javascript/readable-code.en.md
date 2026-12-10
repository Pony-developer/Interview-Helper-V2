Code is read far more often than it is written. Its first reader is you, in half a year, remembering nothing.

## Names

A good name answers "what is it?" and makes a comment unnecessary.

```js
// before
const d = 86400000;
const arr2 = arr.filter((x) => Date.now() - x.t < d);

// after
const DAY_MS = 24 * 60 * 60 * 1000;
const recentOrders = orders.filter((order) => Date.now() - order.createdAt < DAY_MS);
```

| What | How | Examples |
| --- | --- | --- |
| Variable | noun | `user`, `totalPrice` |
| Function | verb | `loadUser`, `formatPrice` |
| Boolean | question | `isOpen`, `hasAccess`, `canEdit` |
| List | plural | `users`, `selectedIds` |
| Handler | handle/on | `handleSubmit`, `onClose` |

Avoid `data`, `info`, `temp`, `doStuff` and negations such as `isNotDisabled`.

## Functions

- **One task.** If its name needs an "and", there are two functions here.
- **One level of detail.** `checkout` calls `validate`, `pay` and `notify`, and doesn't go into the format of a date.
- **No boolean flags.** `render(true)` says nothing; better two functions or `{ compact: true }`.
- **Returns or changes, not both.** A function called `getUser` must not save anything.

## Comments

Explain **why**, not what:

```js
i++; // increase i                       useless
// Safari fires "blur" twice, so we skip the second one   priceless
```

A commented-out piece of code is better deleted: git remembers it.

## Flat rather than nested

```js
// before: the main path is at the bottom of a pit
function save(user) {
  if (user) {
    if (user.email) {
      if (!user.blocked) {
        return db.save(user);
      }
    }
  }
  return null;
}
// after: exceptions leave at once
function save2(user) {
  if (!user?.email || user.blocked) return null;
  return db.save(user);
}
```

## Let machines argue about style

Spaces, quotes and commas are Prettier's business; suspicious code is ESLint's. A code review is for what machines can't see: is it clear, is it correct, is it needed at all?
