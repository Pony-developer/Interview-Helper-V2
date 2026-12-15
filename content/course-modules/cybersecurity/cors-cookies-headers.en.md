## The same-origin policy

An **origin** is scheme + host + port: `https://contoso.crm4.dynamics.com` and `https://portal.contoso.com` are different origins. The browser's **same-origin policy** lets a page send requests almost anywhere, but **read** responses only from its own origin. That is why `evil.example` can't simply `fetch` your records with your cookies and read them.

## CORS

**Cross-Origin Resource Sharing** is how a server relaxes that rule on purpose. The browser sends `Origin`, and the server answers with headers that say who may read:

```http
Access-Control-Allow-Origin: https://app.contoso.com
Access-Control-Allow-Credentials: true
Access-Control-Allow-Methods: GET, POST
Access-Control-Allow-Headers: Content-Type, Authorization
```

For "non-simple" requests (JSON bodies, custom headers, `PUT`/`DELETE`) the browser first sends an `OPTIONS` **preflight** and only then the real request.

Mistakes that turn CORS into a hole:

- **reflecting any `Origin`** back together with `Allow-Credentials: true`: every site can now read responses with the user's cookies;
- **allowing `null`** as an origin (sandboxed iframes and local files send it);
- **suffix or substring checks**: `origin.endsWith("contoso.com")` accepts `evilcontoso.com`;
- forgetting that CORS protects **reading**, not sending: CSRF is still possible without it.

`Access-Control-Allow-Origin: *` can't be combined with credentials, so it's only for public, cookie-less data.

Where you configure it in the Microsoft stack: **Power Pages** site settings (`HTTP/Access-Control-Allow-Origin`, `HTTP/Access-Control-Allow-Credentials` and friends); **Azure Functions** and **API Management** CORS settings for your integration APIs. The Dataverse Web API itself handles CORS for single-page apps that use OAuth tokens; you don't configure it.

## Cookies

```http
Set-Cookie: __Host-session=8c1f…; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=3600
```

| Attribute | Protects against |
| --- | --- |
| `Secure` | sending the cookie over plain HTTP |
| `HttpOnly` | reading the cookie from JavaScript (XSS stealing the session) |
| `SameSite=Lax` / `Strict` | sending it with cross-site requests (CSRF) |
| `__Host-` prefix | requires `Secure`, `Path=/` and no `Domain`, so a subdomain can't overwrite it |
| short `Max-Age` | a stolen cookie staying valid for long |

Avoid `Domain=contoso.com` for session cookies unless every subdomain is equally trusted: one compromised marketing site on `promo.contoso.com` then receives the session.

## Security headers checklist

| Header | Value | Why |
| --- | --- | --- |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | only HTTPS from now on, no downgrade |
| `Content-Security-Policy` | see the previous lecture | stops XSS, controls framing |
| `X-Frame-Options` | `SAMEORIGIN` | clickjacking, for old browsers |
| `X-Content-Type-Options` | `nosniff` | the browser trusts `Content-Type` instead of guessing; an uploaded "image" can't run as script |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | full URLs (with record ids or tokens) don't leak to other sites |
| `Permissions-Policy` | `camera=(), geolocation=()` | features the page never uses stay off |
| `Cache-Control` | `no-store` on pages with personal data | shared computers and proxies don't keep copies |

Dynamics 365 and Power Pages set several of these for you; check the actual responses in the browser's developer tools rather than assuming. In Power Pages you can add or override headers with `HTTP/<header-name>` site settings.
