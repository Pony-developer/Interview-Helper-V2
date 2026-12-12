Write `createAuthFetch({ request, refresh, onLogout })`. `request(url, token)` returns a promise of `{ status, body }`; `refresh()` returns a promise of a new token or throws. The result is `authFetch(url)`:

- it sends the current token (the first one comes from `refresh()`);
- on `401` it renews the token **once** and repeats the request; if it's `401` again, or `refresh` fails, it calls `onLogout()` and throws `Error("logged out")`;
- several simultaneous requests that got `401` must share **one** renewal;
- otherwise it returns `body`.

## Expected output

```text
/me with token-1 refreshes: 1
[ '/a with token-2', '/b with token-2', '/c with token-2' ] refreshes: 2
-> log in again
logged out refreshes: 3
```
