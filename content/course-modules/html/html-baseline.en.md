HTML has no version 6. It's a **living standard** of WHATWG, and new things appear in browsers all the time. How do you know if something may already be used?

**Baseline** is a mark on MDN and caniuse:

| Mark | Meaning |
| --- | --- |
| *Newly available* | all the main browsers have it; for half of your visitors it may be too early |
| *Widely available* | for 2.5 years already: use it |
| *Limited availability* | some browsers don't have it |

## HTML is made for growth

A browser skips an unknown tag and shows its content, ignores an unknown attribute, and an unknown `type` becomes `text`. So many new things are safe right away:

| New | In an old browser |
| --- | --- |
| `loading="lazy"` | loads at once |
| `<search>` | an ordinary block |
| `<details name>` | several can be open |
| `inputmode`, `enterkeyhint` | an ordinary keyboard |
| `popover` | **always seen!** Hide it in CSS: `[popover]:not(:popover-open)` |
| `<dialog>` with `command` | the button does nothing: a script is needed |

Ask yourself: "what will a person see if this doesn't work?" If the answer is "a bit less beautiful", go ahead. If "they won't be able to pay", you need a fallback.

## How to check support

```js
if (!("popover" in HTMLElement.prototype)) await import("./popover-polyfill.js");
```

## Where to read

- **html.spec.whatwg.org**: the standard, the final word;
- **developer.mozilla.org** (MDN): clear and with examples;
- **web.dev**, **webstatus.dev**: news;
- **validator.w3.org/nu**: the checker.
