A page has parts: a header, a menu, the main content. If they're all `<div>`, only the eyes see that. Semantic elements create **landmarks**, and a screen reader jumps between them with one key.

```html
<body>
  <header>
    <a href="/">Space Club</a>
    <nav aria-label="Main">…</nav>
  </header>

  <main>
    <h1>Tents</h1>
    …
  </main>

  <aside>Related articles</aside>

  <footer>© 2026</footer>
</body>
```

| Element | What's in it | Landmark |
| --- | --- | --- |
| `<header>` | logo, menu, search | banner |
| `<nav>` | a block of **main** links | navigation |
| `<main>` | what the page exists for; only one, visible | main |
| `<aside>` | what's beside the topic: ads, related | complementary |
| `<footer>` | contacts, rights | contentinfo |
| `<search>` | search or filters | search |
| `<form aria-label>` | a form with a name | form |
| `<section aria-label>` | a section with a name | region |

## Details

- `<header>` and `<footer>` may also be inside an `<article>`: then they're the header and the footer of the article, not landmarks.
- Not every list of links is a `<nav>`: three links in the footer may be just a list.
- Two `<nav>` on a page? Name them: `aria-label="Main"`, `aria-label="Breadcrumbs"`. Don't write the word "navigation": it's announced anyway.
- The page content that's repeated everywhere (a logo, a menu) doesn't belong to `<main>`.
