Write `createClient(fetchFn)` with the method `get(url)`:

- if the response isn't `ok`, throws `Error("HTTP <status>")`;
- returns the result of `response.json()`;
- **caches** successful results;
- two simultaneous requests for one URL make **one** call of `fetchFn`;
- errors aren't cached: the next call tries again.

## Expected output

```text
{ url: '/a' } { url: '/a' } calls: 1
calls: 1
HTTP 500
{ url: '/broken' } calls: 3
```
