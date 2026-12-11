**How does the browser parse HTML?**
Bytes → characters (the encoding) → tokens → the tree. The parser never fails: for every mistake there's a rule of recovery (foster parenting for text in a table, the adoption agency algorithm for crossed tags). It's one-pass but may be interrupted by a script. Meanwhile the *preload scanner* looks ahead and starts downloading `src` and `href`. That's why a picture in HTML loads sooner than one added by a script.

**How would you speed up the first screen?**
Measure first (LCP, what it is and what it waits for). Then: server response and streaming HTML, critical CSS, `defer` for scripts, the main picture right in HTML with `fetchpriority`, fonts with `preload` and `font-display: swap`, `preconnect`, a CDN, HTTP caching, 103 Early Hints.

**SSR, CSR, SSG, hydration?**
CSR: empty HTML, everything is drawn by JavaScript: slow start, bad for SEO. SSR: the server sends ready HTML for each request. SSG: the HTML is prepared at build time. Hydration: JavaScript connects handlers to ready HTML. A mismatch in the markup (say, a `div` in a `p`) breaks hydration, because the browser repairs the tree.

**What is the shadow DOM? When is it worth it?**
An isolated tree inside an element: styles and selectors don't get in or out. Good for widgets on others' pages and design systems for different frameworks. The price: styling only through variables and `::part`, forms need `ElementInternals`, `id` references don't cross the border.

**How would you build accessibility into a process?**
A standard (WCAG 2.2 AA) in the definition of done; ready components; a linter and axe in CI; manual checks with a keyboard and NVDA/VoiceOver; testing with users. Automation finds about a third.

**How do you protect a page at the level of HTML and headers?**
Escaping by context, CSP with a nonce, SRI, `sandbox`, `frame-ancestors`, `SameSite` cookies + CSRF token, Trusted Types.

**What are bfcache and `Cache-Control: no-store`?**
The browser keeps the whole page in memory so that "Back" is instant. `unload` handlers get in its way, and so may `no-store`.

**`iframe`, web component or microfrontend?**
`iframe`: full isolation, but heavy, sizes and communication through `postMessage`. A component: light, but no isolation of scripts. The choice depends on whether you trust the code.

## Live coding

Typical tasks: a form with validation, an accessible accordion or modal window, a table from data, "find ten mistakes in this markup". Think aloud, begin with semantics, mention the keyboard and empty states.
