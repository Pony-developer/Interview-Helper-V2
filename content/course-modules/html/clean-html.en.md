Good HTML is understood by the one who sees it for the first time.

## A style guide in ten lines

1. Two spaces per level; a child is deeper than its parent.
2. Lowercase names, double quotes.
3. Boolean attributes without a value: `disabled`.
4. `class` first, then `id`, `data-*`, `src`/`href`, `alt`, `aria-*`.
5. Close everything.
6. Classes say **what it is** (`price`), not what it looks like (`red-big`).
7. No wrappers without a reason.
8. No `style="…"`.
9. Comments explain **why**, not what.
10. Content without styles must still make sense: switch CSS off and read.

## div soup

```html
<!-- Before -->
<div class="card"><div class="card-inner"><div class="title-wrap">
  <div class="title">Tent</div>
</div></div></div>

<!-- After -->
<article class="card"><h3>Tent</h3></article>
```

## Obsolete things

| Was | Now |
| --- | --- |
| `<center>`, `align` | CSS `text-align` |
| `<font>`, `color`, `bgcolor` | CSS |
| `<big>`, `<tt>`, `<strike>` | CSS, `<code>`, `<s>` |
| `<marquee>`, `<blink>` | don't |
| `<frame>`, `<frameset>` | `<iframe>` or ordinary pages |
| `<acronym>` | `<abbr>` |
| `name` on `<a>` | `id` |
| `type="text/javascript"` | nothing: it's the default |

## Tools

- **validator.w3.org** (Nu Html Checker) finds mistakes by the standard;
- **axe DevTools**, **Lighthouse**, **WAVE**: accessibility;
- **HTMLHint**, **Prettier**: style and formatting in the editor;
- DevTools → *Elements*: what the browser actually made.
