To draw the first pixel, the browser needs the HTML and **all the CSS** from the `head`. An ordinary script stops everything.

```text
HTML ──┬─ <link stylesheet>  → drawing waits
       ├─ <script src>       → reading and drawing wait
       ├─ <script defer>     → nobody waits
       └─ <img>              → nobody waits
```

## Three numbers Google measures

| Metric | What it means | Good | What helps in HTML |
| --- | --- | --- | --- |
| **LCP** | when the largest element appeared | < 2.5 s | `fetchpriority="high"` on the main picture, no `lazy` |
| **CLS** | how much the page jumped | < 0.1 | `width` and `height` on pictures and frames |
| **INP** | how fast it reacts | < 200 ms | less JavaScript |

## Hints for the browser

```html
<link rel="preconnect" href="https://fonts.example.com" crossorigin>
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="modulepreload" href="/js/app.js">
<link rel="prefetch" href="/checkout">
<link rel="dns-prefetch" href="https://stats.example.com">
```

| `rel` | Says |
| --- | --- |
| `preconnect` | I'll need this server soon: connect |
| `preload` | I'll need this file **now**: download |
| `prefetch` | the **next** page will need it: when you've got time |
| `modulepreload` | the same as preload for a module |

`preload` requires `as`; for fonts `crossorigin` is always needed, even from your own server. Don't preload everything: if everything is urgent, nothing is.

Link a stylesheet that's only for printing with `media="print"`: it doesn't hold up the drawing.
