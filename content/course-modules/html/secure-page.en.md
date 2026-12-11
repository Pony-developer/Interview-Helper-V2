1. Add a CSP: by default only from one's own site (`'self'`).
2. The library from the CDN must be checked with the fingerprint `sha384-abc123`.
3. The button has an inline handler, which the CSP will block. Remove it and give the button the id `pay`, so that the file `app.js` can find it.
4. The transfer form must have a hidden CSRF token `csrf` with the value `f3a9` and must not show its data in the address.
