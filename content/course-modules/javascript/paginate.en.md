`fetchPage(n)` returns a promise of `{ items, next }`, where `next` is the number of the next page or `null`. Write the async generator `paginate(fetchPage)` that yields the items one by one.

Then write `findFirst(source, test)`: it returns the first matching item of an async source, or `null`, and doesn't load unnecessary pages.

## Expected output

```text
load page 1
load page 2
load page 3
[ 1, 2, 3, 4, 5 ]
load page 1
load page 2
found 3
load page 1
load page 2
load page 3
found null
```
