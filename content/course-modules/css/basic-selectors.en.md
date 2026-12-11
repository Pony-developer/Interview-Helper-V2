A selector answers one question: **which elements** does the rule style?

| Selector | Finds |
| --- | --- |
| `p` | every `<p>` |
| `.note` | every element with `class="note"` |
| `#menu` | the element with `id="menu"` |
| `*` | everything |
| `p.note` | a `<p>` that has the class `note` |
| `.btn.primary` | elements with both classes |
| `h1, h2` | every `h1` and every `h2` |

**Classes are your main tool.** One class can be on many elements, and one element can have many classes: `class="btn primary"`. Ids are unique on the page and very strong in the cascade (you'll see why that hurts), so keep them for JavaScript and links.

## Combinators: where the element is

```html
<nav>
  <a href="/">Home</a>
  <ul>
    <li><a href="/about">About</a></li>
  </ul>
</nav>
```

| Selector | Means | Finds here |
| --- | --- | --- |
| `nav a` | an `a` anywhere inside `nav` | both links |
| `nav > a` | an `a` that is a direct child | only Home |
| `a + ul` | a `ul` right after an `a` | the list |
| `a ~ ul` | any later sibling `ul` | the list |

Read combinators **from right to left**: `nav > a` is "an `a` whose parent is `nav`". The styled element is always the last one.

A useful trick: `li + li { margin-top: 8px }` puts space **between** items, with none before the first one.

## Watch the space

`.btn .primary` (a space) is a `.primary` **inside** a `.btn`. `.btn.primary` (no space) is **one** element with both classes. This is the most common selector typo.
