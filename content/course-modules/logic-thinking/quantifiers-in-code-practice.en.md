Write five small functions. Don't use a flag variable: use `every`, `some` and `find`, or leave the loop as soon as the answer is known.

- `allPaid(orders)`: is every order paid? Remember what the answer for an empty list is.
- `safeToDeploy(reviews)`: there's **at least one** review, and all of them are approvals (`ok`).
- `hasVariant(product, color, size)`: one variant has **both** the colour and the size.
- `everyServiceHasOwner(services, people)`: for every service there's somebody whose `owns` list contains it.
- `orphan(services, people)`: the first service without an owner, or `null`.

## Expected output

```text
false true true
false true false
true false
true false true
mail null
```
