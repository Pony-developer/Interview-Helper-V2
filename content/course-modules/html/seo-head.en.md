A search robot downloads the HTML, reads it, follows the links. Help it:

```html
<title>Tents for two — Space Club</title>
<meta name="description" content="12 light tents from 900 grams. Delivery in a day.">
<link rel="canonical" href="https://spaceclub.ua/tents">
```

| Tag | Why |
| --- | --- |
| `title` | the link in the results: up to ~60 characters, unique, the main thing first |
| `description` | the text under it: up to ~160 characters |
| `rel="canonical"` | the main address, if the page opens at several: `/tents`, `/tents?utm=fb` |
| `meta name="robots" content="noindex"` | don't show the page in search: a cart, a thank-you page |
| `rel="alternate" hreflang="uk"` | the same page in another language |

## In the body

- one `h1` that says what the page is about, an honest hierarchy of headings;
- links are `<a href>`: a robot doesn't press buttons;
- the link's text says where it leads;
- `alt` on pictures;
- the text is in HTML, not in a picture. Text that only JavaScript adds is seen by Google later and by others perhaps never.

## What doesn't help

`<meta name="keywords">` has been ignored since 2009. Hidden text with keywords, the same title on all pages, a hundred `<strong>`: they do harm.

## Not only HTML

`robots.txt` says where not to go, `sitemap.xml` lists the pages. `noindex` works only if the robot **can** open the page, so don't close it in `robots.txt` at the same time.
