A router for a small CRM API. The types are written: `Params<"/accounts/:id/contacts/:contactId">` is `{ id: string; contactId: string }`, so a handler can't read a parameter its pattern doesn't have, and `buildPath` won't compile without every parameter. Implement:

- `buildPath(pattern, params)`: replaces each `:name` with the URL-encoded value (`encodeURIComponent`);
- `matchPath(pattern, url)`: the decoded parameters when the URL matches the pattern segment by segment, otherwise `null`. The number of segments must be equal;
- `createRouter()`: `on(pattern, handler)` registers a route and returns the router, so calls chain; `handle(url)` runs the first matching handler with its parameters and returns what it returns, or `404 <url>` when nothing matches.

Inside `createRouter` you'll store handlers of different parameter types in one array; a cast to `(params: Record<string, string>) => string` is the honest way to do it.

## Expected output

```text
/accounts/A-1/contacts/C%207
/health
{ id: '42' }
null
{ accountId: 'A-1', contactId: 'C 7' }
account 7
contact 3 of account 7
ok
404 /leads/1
```
