XSS runs the attacker's code on your site. The attacks in this lecture don't need that: they abuse the fact that the browser sends the victim's cookies, or shows your page, wherever the attacker wants.

## Cross-site request forgery (CSRF)

The victim is signed in to `portal.contoso.com`. They open `evil.example`, which contains:

```html
<form action="https://portal.contoso.com/profile/update" method="post">
  <input type="hidden" name="emailaddress1" value="attacker@evil.example">
</form>
<script>document.forms[0].submit()</script>
```

If the portal relies only on the session cookie, the browser attaches it and the change goes through: the attacker now owns the password reset address.

Defences, best used together:

- **SameSite cookies.** `SameSite=Lax` doesn't send the cookie with cross-site POSTs; `Strict` doesn't send it with any cross-site request. Always set the attribute explicitly: only Chromium browsers (Chrome, Edge) treat a missing one as `Lax`, and even they still send such a cookie with cross-site POSTs for the first two minutes. Firefox and Safari don't apply that default.
- **Anti-forgery tokens.** A random value tied to the session, put into each form or header, and checked by the server. The attacker's site can't read it. Power Pages does this for you: forms carry `__RequestVerificationToken`, and calls to the portal Web API must send it in a header (the `shell.getTokenDeferred()` helper fetches it). Don't strip or bypass it in custom code.
- **Check `Origin` / `Sec-Fetch-Site`** on state-changing requests.
- **Never change state with GET.** A link or an `<img>` can trigger a GET.

APIs that authenticate with a bearer token in the `Authorization` header (the Dataverse Web API used by integrations, MSAL in a SPA) aren't open to classic CSRF: the browser never adds that header on its own.

## Clickjacking

The attacker's page loads your page in an invisible `<iframe>` and places a tempting button over your "Approve" or "Delete" button. The victim clicks your page without seeing it.

Defence: tell the browser who may frame you.

```http
Content-Security-Policy: frame-ancestors 'self' https://contoso.crm4.dynamics.com
X-Frame-Options: SAMEORIGIN
```

`frame-ancestors` is the modern header and allows a list; `X-Frame-Options` is the older one for old browsers. In Power Pages both are site settings (`HTTP/X-Frame-Options`, `HTTP/Content-Security-Policy`). If you embed a portal or an external app into a model-driven form, list exactly the hosts that need it, not `*`.

## Open redirects

A sign-in page sends the user to `?returnUrl=` afterwards. If it accepts any URL, `https://portal.contoso.com/signin?returnUrl=https://evil.example/fake-login` becomes a perfect phishing link: the domain is real.

```js
function safeReturnUrl(value) {
  // a single leading slash: "/cases"; not "//evil.example" or "/\evil.example"
  if (/^\/(?![\/\\])/.test(value)) return value;
  return "/";
}
```

Allow relative paths, or full URLs whose host is on an allow-list (compare the parsed `URL.host`, never `includes("contoso.com")`, which `contoso.com.evil.example` passes).

## Cross-window messages

`postMessage` is how web resources, PCF controls, embedded canvas apps and portals talk across frames. On the receiving side, always check the sender:

```js
window.addEventListener("message", (event) => {
  if (event.origin !== "https://contoso.crm4.dynamics.com") return;
  const data = typeof event.data === "object" ? event.data : null;
  if (!data || data.type !== "recordSaved") return;
  // treat data.* as untrusted input from here on
});
```

On the sending side, pass the exact target origin instead of `"*"`, or any page that manages to load in that frame reads your message.
