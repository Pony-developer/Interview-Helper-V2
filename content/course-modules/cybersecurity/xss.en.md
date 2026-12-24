**Cross-site scripting (XSS)** is injection into a web page: the attacker's text is placed into HTML and the browser runs it as script. That script runs with the victim's session: in a model-driven app it can call the Web API as that user, read records, change them, or show a fake sign-in dialog.

## Three kinds

- **Stored XSS.** The payload is saved in the database (an account description, a case title, a portal comment) and runs for everyone who views it. The most dangerous kind in a CRM, where data typed by one user is shown to many, including administrators.
- **Reflected XSS.** The payload comes from the request (a query string, a form post) and is echoed back in the response. The victim is lured with a link.
- **DOM-based XSS.** Script on the page reads attacker-controlled data (`location.hash`, the `data` parameter of a web resource, `postMessage`) and writes it into the DOM. The server never sees it.

## Where it hides in Dynamics 365

- HTML web resources that build markup with `innerHTML`, `insertAdjacentHTML`, `document.write` or jQuery's `.html()` from record data or from the URL.
- PCF controls that render record values as HTML.
- Power Pages: Liquid templates that print user data without `escape`, custom JavaScript on pages, content snippets edited by many people.
- Rich text columns: the platform sanitises them, but your custom rendering of that HTML elsewhere must sanitise again.
- Email templates and notes shown in custom pages.

## The fix: encode for the context

The same value needs different encoding depending on **where** it lands:

| Context | Example | Encoding |
| --- | --- | --- |
| HTML text | `<span>VALUE</span>` | `&` `<` `>` `"` `'` to entities |
| Quoted HTML attribute | `<input value="VALUE">` | the same, and always quote attributes |
| JavaScript string | `var x = 'VALUE';` | `\uXXXX` for every non-alphanumeric character |
| URL parameter | `?q=VALUE` | `encodeURIComponent` |
| URL in `href` / `src` | `<a href="VALUE">` | check the scheme: only `https:`, `http:`, `mailto:` |
| CSS | `style="color: VALUE"` | avoid; use an allow-list of values |

Some contexts are never safe for untrusted data: inside `<script>` blocks as code, event handler attributes (`onclick="..."`), `eval`, `setTimeout("string")`, `new Function`.

## Better than encoding: APIs that don't parse HTML

```js
// Unsafe
container.innerHTML = "<b>" + account.name + "</b>";

// Safe: the browser treats the value as text
const b = document.createElement("b");
b.textContent = account.name;
container.append(b);
```

`textContent`, `setAttribute` (for non-URL attributes), `createElement` and the frameworks' default bindings (`{value}` in React, `{{ }}` in Angular) encode for you. The dangerous escape hatches have honest names: `dangerouslySetInnerHTML`, `bypassSecurityTrustHtml`.

## When you must render HTML

Some content really is HTML (a rich text column, a knowledge article). Then **sanitise** it with a maintained library such as DOMPurify, configured with an allow-list of tags and attributes, and never with home-made regular expressions.

## Layers on top

- **Content Security Policy** stops injected inline scripts from running, even when an encoding bug slips through (next module).
- **Trusted Types** (`require-trusted-types-for 'script'`) makes the browser reject strings passed to `innerHTML` and similar sinks unless they come from an approved policy. All major browsers support it since 2026, so it's now a real layer rather than a Chrome-only extra. Try it in report-only mode first: old libraries break.
- **HttpOnly cookies** keep session cookies away from script, but XSS can still act as the user, so it's a mitigation, not a fix.
