Most vulnerabilities in JavaScript applications come from a handful of habits. Here they are, with the safe alternative.

| Dangerous | Safe |
| --- | --- |
| `el.innerHTML = userText` | `el.textContent = userText`, or a sanitiser with an allow-list |
| `eval`, `new Function`, `setTimeout("code")` | real functions |
| `href = userUrl` | check the protocol: only `https:`, `http:`, `mailto:` |
| `obj[userKey] = value` | a `Map`, or block `__proto__`, `constructor`, `prototype` |
| `` `SELECT … WHERE id = ${id}` `` | query parameters |
| `Math.random()` for tokens | `crypto.getRandomValues`, `crypto.randomUUID` |
| `password === stored` | hashing on the server: bcrypt, scrypt, Argon2 |
| `window.addEventListener("message", …)` without a check | compare `event.origin` with a known address |
| secrets in the frontend bundle | keep them on the server |

## Allow-lists beat block-lists

Lists of "dangerous" things are always incomplete: there are dozens of ways to run a script in HTML. Describe what is **allowed**, and reject everything else:

```js
const SAFE_PROTOCOLS = new Set(["https:", "http:", "mailto:"]);
function safeUrl(text) {
  try {
    const url = new URL(text, location.origin);
    return SAFE_PROTOCOLS.has(url.protocol) ? url.href : "about:blank";
  } catch {
    return "about:blank";
  }
}
```

## Comparing secrets

`a === b` stops at the first differing character, so the time of the answer tells an attacker how many characters were right. For secrets, compare all the characters always (`crypto.timingSafeEqual` in Node). It matters on servers; in a browser the user already knows their own data.

## Rate limits and messages

Don't say "this e-mail isn't registered" on a login form: that helps to find valid accounts. "Wrong e-mail or password" is enough. Limit attempts, and on a server add a delay after failures.

## Dependencies

`npm install` runs other people's code, sometimes at install time. Prefer well-known packages, commit the lock file, run `npm audit`, update regularly. Fewer dependencies mean fewer surprises.
