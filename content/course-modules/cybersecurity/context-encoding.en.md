An HTML web resource prints record data in four different places. Write the four helpers it needs.

- `html(s)` encodes text for HTML content and quoted attributes: `&` → `&amp;`, `<` → `&lt;`, `>` → `&gt;`, `"` → `&quot;`, `'` → `&#x27;`. Encode `&` correctly even when it is first.
- `js(s)` encodes text for a JavaScript string literal inside a page: every character except Latin letters, digits, space, comma and full stop becomes `\uXXXX`, with 4 upper-case hex digits of its UTF-16 code (`<` → `\u003C`).
- `url(s)` encodes a query-string value: `encodeURIComponent` does exactly this.
- `safeHref(s)` returns a link that is safe for `href`: parse `s` with `new URL(s, "https://contoso.crm4.dynamics.com")` (so relative paths resolve against the org) and return its `href` when the protocol is `https:`, `http:` or `mailto:`. Otherwise, or if the URL can't be parsed, return `"about:blank"`. The URL parser also lower-cases the scheme and trims spaces, so `"  JaVaScRiPt:"` can't sneak past.

## Expected output

```text
html: <span title="&lt;img src=x onerror=alert(1)&gt;">&lt;img src=x onerror=alert(1)&gt;</span>
js:   var name = '\u003Cimg src\u003Dx onerror\u003Dalert\u00281\u0029\u003E';
url:  /search?q=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E
html: <span title="Tom &quot;the boss&quot; O&#x27;Neil">Tom &quot;the boss&quot; O&#x27;Neil</span>
js:   var name = 'Tom \u0022the boss\u0022 O\u0027Neil';
url:  /search?q=Tom%20%22the%20boss%22%20O'Neil
html: <span title="&lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;">&lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;</span>
js:   var name = '\u003C\u002Fscript\u003E\u003Cscript\u003Ealert\u00281\u0029\u003C\u002Fscript\u003E';
url:  /search?q=%3C%2Fscript%3E%3Cscript%3Ealert(1)%3C%2Fscript%3E
html: <span title="a&amp;b=c d/é">a&amp;b=c d/é</span>
js:   var name = 'a\u0026b\u003Dc d\u002F\u00E9';
url:  /search?q=a%26b%3Dc%20d%2F%C3%A9
href: https://learn.microsoft.com/power-apps/
href: https://contoso.crm4.dynamics.com/main.aspx?etn=account&pagetype=entityrecord
href: about:blank
href: about:blank
href: about:blank
href: mailto:support@contoso.com
href: about:blank
```
