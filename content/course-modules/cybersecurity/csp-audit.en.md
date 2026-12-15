Before switching CSP on for a portal and a set of web resources, the team wants a quick audit of the candidate policies. Write `audit(header)`, which returns an array of issues (strings) in this order:

1. **Parse** the header: directives are separated by `;`, the first word is the name (case-insensitive), the rest are sources separated by whitespace. Skip empty parts. If a directive repeats, the browser uses the first one, so do you.
2. The **script sources** are `script-src`, or `default-src` when there is no `script-src`. If there is neither: `no script-src or default-src: scripts load from anywhere`. Otherwise, check the script sources:
   - `'unsafe-inline'` without any nonce or hash source (`'nonce-…'`, `'sha256-…'`, `'sha384-…'`, `'sha512-…'`): `script-src allows 'unsafe-inline'`;
   - `'unsafe-eval'`: `script-src allows 'unsafe-eval'`;
   - `*`, `https:` or `http:`: `script-src allows any host`;
   - `data:`: `script-src allows data: URLs`.
3. No `object-src`, unless `default-src` contains `'none'`: `object-src should be 'none'`.
4. No `base-uri`: `base-uri is missing`.
5. No `frame-ancestors`: `frame-ancestors is missing: the page can be framed`.

## Expected output

```text
strict: OK
legacy portal: 6 issue(s)
  - script-src allows 'unsafe-inline'
  - script-src allows 'unsafe-eval'
  - script-src allows any host
  - object-src should be 'none'
  - base-uri is missing
  - frame-ancestors is missing: the page can be framed
web resource: OK
frame only: 3 issue(s)
  - no script-src or default-src: scripts load from anywhere
  - object-src should be 'none'
  - base-uri is missing
cdn: 2 issue(s)
  - script-src allows any host
  - script-src allows data: URLs
```
