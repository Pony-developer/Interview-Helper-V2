```js
async function getJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}
const user = await getJson("/api/users/7");
```

## The main trap

`fetch` is rejected only when there is **no answer at all**: no network, a wrong domain, blocked by CORS, aborted. The answers 404 and 500 are fulfilled promises. Always check `response.ok`.

Another `await` is needed for the body: headers come first, the body streams after them. It can be read only once: `json()`, `text()`, `blob()`, `formData()`.

## Sending

```js
await fetch("/api/users", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name: "Ann" }),
});
await fetch("/upload", { method: "POST", body: new FormData(form) }); // don't set Content-Type!
```

Build addresses safely: `new URLSearchParams({ q: "tea & milk" })` encodes special characters for you.

| Method | Meaning | Safe to repeat |
| --- | --- | --- |
| GET | read | yes |
| POST | create | **no** |
| PUT | replace | yes |
| PATCH | change partly | not necessarily |
| DELETE | delete | yes |

## A checklist for real projects

1. Check `response.ok`.
2. Set a time limit: `signal: AbortSignal.timeout(8000)`.
3. Abort when the result is no longer needed.
4. Retry only safe methods, with a growing pause.
5. Check the shape of the data.
6. Show three states to the user: loading, error, empty.

## CORS

A browser doesn't let a page read answers from **another origin** (protocol + domain + port) unless that server allows it with the header `Access-Control-Allow-Origin`. For unusual requests (JSON, extra headers, PUT, DELETE) the browser first sends a **preflight** `OPTIONS` request.

This is fixed **on the server**. `mode: "no-cors"` doesn't help: the answer will be unreadable. And CORS doesn't protect your API from `curl`, only users from foreign pages.
