**How do `defer`, `async` and `type="module"` differ?**
All load in parallel. `async` runs as soon as it arrives, with no order. `defer` runs after the parsing, in order, before `DOMContentLoaded`. A module is deferred by default, runs once, has its own scope and strict mode.

**What is the critical rendering path?**
HTML → DOM, CSS → CSSOM, together the render tree → layout → paint → composite. CSS blocks drawing, an ordinary script blocks parsing (and waits for the CSS above it).

**How do `srcset`/`sizes` differ from `<picture>`?**
`srcset` is the same picture in different sizes, and the browser chooses. `<picture>` is different pictures (crop, format), and you choose: the first suitable `<source>`.

**`preload`, `prefetch`, `preconnect`?**
`preload`: a file for this page, right now. `prefetch`: for the next one, when idle. `preconnect`: a connection with a server beforehand.

**What affects LCP and CLS in HTML?**
LCP: the main picture in HTML (not in CSS or JS), `fetchpriority="high"`, no `lazy`. CLS: `width` and `height` on pictures and frames.

**How do you make a modal window accessible?**
`<dialog>` + `showModal()`: focus goes inside and doesn't leave, Esc closes, the page is inert, the focus returns. Plus a name through `aria-labelledby`.

**First rule of ARIA?**
Don't use ARIA if there's a native element. ARIA changes only what a screen reader says, not behavior.

**How does a screen reader learn an element's name?**
`aria-labelledby` → `aria-label` → native (`label`, `alt`, `caption`, text) → `title`.

**What's the difference between `hidden`, `aria-hidden` and `inert`?**
`hidden`: from everyone. `aria-hidden`: only from the reader (don't put on focusable things). `inert`: visible, but can't be clicked, focused or read.

**What isn't sent with a form?**
Fields without `name`, `disabled`, unchecked checkboxes and radios, buttons that weren't pressed.

**What is XSS, and how do you protect from it?**
Someone else's script on your page. Escape output, don't use `innerHTML` with data, check `href`, set CSP, sanitize rich text.

**What is progressive enhancement?**
The basis works with HTML alone; CSS and JavaScript improve it. A form is sent without a script; with it, without reloading.
