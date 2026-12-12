Write `inspect(token, now)` for the frontend: it doesn't verify the signature (only the server can), but it reads the data. `now` is in seconds.

- A token must have three parts with `.`; otherwise return `{ valid: false, reason: "malformed" }`. The same if a part isn't valid base64url JSON.
- base64url differs from base64: `-` instead of `+`, `_` instead of `/`, no `=` at the end. Decode it as UTF-8.
- If `alg` in the header is `none`, the reason is `"unsigned"`.
- If `exp` (in seconds) is not later than `now`, the reason is `"expired"`; if `nbf` is later than `now`, `"not yet valid"`.
- Otherwise `{ valid: true, user: sub, name, expiresIn }`, where `expiresIn` is seconds left.

`atob` is allowed.

## Expected output

```text
{ valid: true, user: '42', name: 'Оля ✓', expiresIn: 600 }
{ valid: false, reason: 'expired' }
{ valid: false, reason: 'not yet valid' }
{ valid: false, reason: 'unsigned' }
{ valid: false, reason: 'malformed' }
{ valid: false, reason: 'malformed' }
```
