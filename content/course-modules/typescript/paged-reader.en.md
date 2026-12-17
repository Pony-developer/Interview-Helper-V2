A `Connection` serves contacts page by page and must be closed when you're done (it implements `Disposable`). Build a lazy reader on top of it:

- `pages(conn, size)`: an async generator that fetches page after page, following `next`, and yields each page's items;
- `items(source)`: an async generator that turns a stream of pages into a stream of single items (`yield*` helps);
- `take(source, n)`: the first `n` items as an array. Stop reading as soon as you have them, so no extra page is fetched;
- `chunk(list, size)`: a **sync** generator that yields arrays of `size` items (the last one may be shorter);
- `firstNames(n)` and `countAll()`: open a connection with `using`, so it's closed however the function ends, and return the names of the first `n` contacts / the number of all contacts.

The two lines at the top give `Symbol.dispose` a value in browsers that don't have it yet; leave them in place.

## Expected output

```text
open #1
  fetch #1 from 0
  fetch #1 from 3
close #1
[ 'Contact 1', 'Contact 2', 'Contact 3', 'Contact 4' ]
open #2
  fetch #2 from 0
  fetch #2 from 3
  fetch #2 from 6
close #2
7
[ [ 1, 2 ], [ 3, 4 ], [ 5 ] ]
open #3
  fetch #3 from 0
close #3
caught: lost the network
```
