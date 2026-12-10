Write `loadConfig(text)`:

- if the text isn't valid JSON, return `{ ok: false, error: "bad json" }`;
- if the parsed value isn't a plain object (it may be an array or `null`), return `{ ok: false, error: "not an object" }`;
- `port` must be an integer from 1 to 65535, otherwise return `{ ok: false, error: "bad port" }`; a missing port becomes `3000`;
- turn the ISO string `startedAt`, if present, into a `Date`;
- otherwise return `{ ok: true, config }`.

Then write `dump(config)`: JSON that hides every key containing `secret` in any case, at any depth.

## Expected output

```text
{ ok: false, error: 'bad json' }
{ ok: false, error: 'not an object' } { ok: false, error: 'not an object' }
{ ok: false, error: 'bad port' }
true 3000 true
{"port":1,"db":{"host":"h"}}
```
