| | Size | Lives | Sent to the server | API |
| --- | --- | --- | --- | --- |
| Cookie | 4 KB | until its date | yes, with every request | text |
| `localStorage` | about 5 MB | until deleted | no | synchronous, strings |
| `sessionStorage` | about 5 MB | until the tab is closed | no | synchronous, strings |
| IndexedDB | hundreds of MB | until deleted | no | asynchronous, objects |
| Cache API | hundreds of MB | until deleted | no | responses, for offline |

## localStorage

```js
localStorage.setItem("theme", "dark");
console.log(localStorage.getItem("theme"));  // dark
console.log(localStorage.getItem("nope"));   // null
localStorage.setItem("cart", JSON.stringify([{ id: 1 }]));
const cart = JSON.parse(localStorage.getItem("cart") ?? "[]");
```

- It stores strings only, so objects go through JSON.
- It may throw: private mode, or no space. Wrap it in `try/catch`.
- It is synchronous: large data slows the page down.
- The `storage` event tells **other** tabs about a change.

## Cookies

A server sets them with the `Set-Cookie` header, and the flags are important:

- `HttpOnly`: JavaScript can't read it. A must for session identifiers;
- `Secure`: over HTTPS only;
- `SameSite=Lax` or `Strict`: not sent from other sites, protection against CSRF.

## Where to keep a token?

Everything in `localStorage` can be read by any script on the page, so one XSS vulnerability gives the token away. A cookie with `HttpOnly; Secure; SameSite` is safer. Don't keep passwords or personal data in browser storage at all.

## IndexedDB

A real database in the browser: objects, indexes, transactions. Its native API is clumsy, so people use wrappers (`idb`, Dexie). It is needed for offline applications and large amounts of data. For a theme and a couple of settings `localStorage` is enough.
