Write `createRouter()` with the methods `add(pattern, name)` (returns the router) and `match(url)`:

- `:id` in a pattern matches one part of the path, `*` at the end matches the rest, including nothing;
- the result is `{ name, params, query }`; values are decoded, and the rest of `*` is in `params.rest`;
- the route added **first** wins; a trailing `/` doesn't matter; `#...` is ignored;
- if nothing fits, the result is `null`.

## Expected output

```text
/ { name: 'home', params: {}, query: {} }
/users/new { name: 'createUser', params: {}, query: {} }
/users/42/?tab=info#top { name: 'user', params: { id: '42' }, query: { tab: 'info' } }
/users/7/posts/%D1%97%D0%B6 { name: 'post', params: { id: '7', post: 'їж' }, query: {} }
/files/a/b.txt { name: 'files', params: { rest: 'a/b.txt' }, query: {} }
/files { name: 'files', params: { rest: '' }, query: {} }
/nope null
/users null
```
