An HTML web resource is opened with `Xrm.Navigation.openWebResource(name, options, data)`, so its URL looks like `?data=id%3D…%26mode%3Dedit%26title%3D…`. The starter splits strings and puts the title straight into HTML. Write `readParams(search)`, where `search` is `location.search`, that returns either the parsed parameters or an error:

1. Read the `data` parameter with `URLSearchParams`. Missing: `{ error: "no data parameter" }`.
2. Parse `data` again with `URLSearchParams`: it is a query string itself.
3. `id` must appear exactly once: otherwise `{ error: "id must appear once" }`.
4. Remove one pair of surrounding braces (`{…}`), convert to lower case, and check it against the GUID pattern (`8-4-4-4-12` hex digits): otherwise `{ error: "bad id" }`.
5. `mode` is `"view"` when missing, and must be `"view"` or `"edit"`: otherwise `{ error: "bad mode" }`.
6. `title` is `""` when missing, at most 100 characters: otherwise `{ error: "title too long" }`.
7. Return `{ id, mode, heading }`, where `heading` is `<h1>` + the title encoded for HTML (`&`, `<`, `>`, `"`, `'`) + `</h1>`.

## Expected output

```text
{"id":"5f1a2b3c-0000-4d4e-8f90-a1b2c3d4e5f6","mode":"edit","heading":"<h1>Acme &amp; Co</h1>"}
{"id":"5f1a2b3c-0000-4d4e-8f90-a1b2c3d4e5f6","mode":"view","heading":"<h1>&lt;img src=x onerror=alert(document.cookie)&gt;</h1>"}
{"error":"bad id"}
{"error":"bad mode"}
{"error":"title too long"}
{"error":"no data parameter"}
{"error":"id must appear once"}
```
