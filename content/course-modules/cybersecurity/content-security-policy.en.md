**Content Security Policy (CSP)** is a response header that tells the browser where scripts, styles, frames and other resources may come from. Its main job is to make XSS fail: even if an attacker injects `<script>` or `onerror=`, the browser refuses to run it.

## How a policy reads

```http
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-3fa9c1' 'strict-dynamic';
  object-src 'none'; base-uri 'self'; frame-ancestors 'self'; report-to csp-endpoint
```

- A policy is a list of **directives** separated by `;`. Each has a list of **sources**.
- `default-src` is the fallback for the fetch directives you don't list (`script-src`, `style-src`, `img-src`, `connect-src`, `font-src`, `frame-src`…).
- `frame-ancestors`, `base-uri` and `form-action` do **not** fall back to `default-src`: list them explicitly.

Common sources:

| Source | Means |
| --- | --- |
| `'self'` | the page's own origin |
| `https://cdn.contoso.com` | a specific host |
| `'none'` | nothing |
| `'nonce-<random>'` | scripts with a matching `nonce` attribute; a new random value per response |
| `'sha256-<hash>'` | an inline script with exactly this content |
| `'strict-dynamic'` | scripts loaded by an already trusted script are trusted too |
| `'unsafe-inline'` | any inline script or handler: this switches off most of the XSS protection |
| `'unsafe-eval'` | `eval`, `new Function`, `setTimeout("string")` |
| `*`, `https:`, `data:` | almost anything; dangerous in `script-src` |

When a nonce or hash is present, browsers ignore `'unsafe-inline'`. That lets you keep `'unsafe-inline'` as a fallback for very old browsers while modern ones stay strict.

## A strict policy

The policy recommended today is **nonce- or hash-based**, not an allow-list of hosts (host lists are easy to bypass through JSONP endpoints and old libraries on allowed CDNs):

```http
script-src 'nonce-{random}' 'strict-dynamic'; object-src 'none'; base-uri 'none'
```

Plus `frame-ancestors` against clickjacking. Move inline event handlers (`onclick="..."`) into `addEventListener`, because no nonce can cover them.

## Rolling it out

Turn on **report-only** first:

```http
Content-Security-Policy-Report-Only: ...; report-to csp-endpoint
```

The browser enforces nothing but reports every violation. Collect the reports, fix the code (or adjust the policy), then switch to enforcing. Older browsers understand `report-uri` instead of `report-to`.

## CSP in a model-driven app

Dynamics 365 / Power Apps lets an admin configure CSP per environment in the Power Platform admin center (**Settings → Privacy + Security → Content security policy**), separately for model-driven and canvas apps: turn enforcement on or off, set a reporting endpoint, and adjust directives. There are two levels, and mixing them up is a common mistake:

| Mode | `script-src` | What it really protects from |
| --- | --- | --- |
| **Default** policy | `* 'unsafe-inline' 'unsafe-eval' blob:` | clickjacking only (`frame-ancestors 'self' https://*.powerapps.com`); injected scripts still run |
| **Strict CSP** | `'self' blob:` and Microsoft's own domains | XSS too: inline scripts, `eval` and unknown hosts are blocked |

So "CSP is on" says little until you know which one. Practical consequences for developers:

- under Strict CSP, web resources that use inline scripts, inline handlers or `eval` break;
- under Strict CSP, scripts from arbitrary CDNs are blocked unless the admin adds the host: ship libraries as web resources in your solution;
- the settings apply to **every** app in the environment, so turn them on in a test environment, then use report-only in production, then enforce;
- if your app is embedded in Teams, SharePoint or a portal, those hosts must be in `frame-ancestors`.

## CSP in Power Pages

A Power Pages site sends the headers from site settings: `HTTP/Content-Security-Policy` (and `HTTP/Content-Security-Policy-Report-Only`). Sites created after **10 November 2025** have a policy from the start:

```text
script-src 'self' content.powerapps.com … 'nonce'; style-src 'unsafe-inline' https:;
```

With `'nonce'` in the setting, Power Pages generates a new value for each request and adds it to the inline scripts of your pages and Liquid templates; inline event handlers are covered by hashes. Scripts that your JavaScript creates at run time don't get the nonce, so move them to files. The default doesn't include `frame-ancestors`, `object-src` or `base-uri`: add them yourself.

**Older sites don't get this automatically.** If the setting is missing, there is no CSP. Remember what the site loads: your own scripts and Liquid-generated pages, the portal's bundled scripts, identity provider pages for sign-in, analytics, maps or CAPTCHA services. Start with report-only, watch the violations, and tighten.
