Serious protection is set up on the server, but HTML helps.

## CSP

*Content Security Policy* is a list of where scripts, styles and pictures may come from. Even if XSS got through, the browser won't run someone else's script:

```html
<meta http-equiv="Content-Security-Policy"
      content="default-src 'self'; script-src 'self'; img-src 'self' https:">
```

An HTTP header is better (`frame-ancestors` and reports don't work in `meta`). With such a policy `onclick="…"` and inline `<script>` don't work either: handlers move to files.

## Files from someone else's server

```html
<script src="https://cdn.example.com/lib.js"
        integrity="sha384-oqVuAfXRKap7fdgcCY5uyk…"
        crossorigin="anonymous"></script>
```

`integrity` (SRI) is a fingerprint of the file. If the file on the CDN is replaced, the browser won't run it.

## Links and frames

| Attribute | What it protects from |
| --- | --- |
| `rel="noopener"` | a new tab managing yours |
| `referrerpolicy="no-referrer"` | leaking the address of your page |
| `<iframe sandbox>` | scripts of an embedded page |
| `<iframe allow="">` | access to the camera and geolocation |

## Forms and CSRF

Someone else's site can send a POST to yours with the cookies of your visitor. That's why a form has a secret token:

```html
<form method="post">
  <input type="hidden" name="csrf" value="f3a9…">
```

The server compares it with its own. ASP.NET adds it by itself. Plus `SameSite` cookies.

Passwords: only HTTPS, only POST, `autocomplete="current-password"`.
