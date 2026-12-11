## A page

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Page — Site</title>
    <meta name="description" content="…">
    <link rel="canonical" href="https://site.com/page">
    <link rel="icon" href="/favicon.svg">
    <meta property="og:title" content="…">
    <meta property="og:image" content="https://site.com/og.jpg">
    <link rel="stylesheet" href="/style.css">
    <script src="/app.js" defer></script>
  </head>
  <body>
    <a href="#main">Skip to content</a>
    <header>…<nav aria-label="Main">…</nav></header>
    <main id="main" tabindex="-1"><h1>…</h1></main>
    <footer>…</footer>
  </body>
</html>
```

## Accessibility in ten steps

1. `lang` on `<html>`.
2. One `h1`, levels aren't skipped.
3. Landmarks; several `nav` have names.
4. `alt` on every picture.
5. A label on every field.
6. Links lead, buttons do.
7. Everything works from the keyboard, the focus is visible.
8. Text contrast is at least 4.5 : 1.
9. Errors and messages are heard (`role="alert"`, `role="status"`).
10. Zooming isn't forbidden.

## Speed

Sizes on pictures and frames; the main picture: `fetchpriority="high"`; everything below: `loading="lazy"`; scripts: `defer`; fonts: `preload` + `crossorigin`.

## Security

Data are put out as text; `href` is checked; foreign scripts have `integrity`; frames have `sandbox`; forms have a token; there's a CSP.
