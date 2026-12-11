## Attribute selectors

| Selector | The attribute… |
| --- | --- |
| `[disabled]` | is present |
| `[type="email"]` | equals |
| `[href^="https"]` | starts with |
| `[href$=".pdf"]` | ends with |
| `[href*="shop"]` | contains |
| `[lang="en" i]` | equals, ignoring case |

## Pseudo-classes: a state or a place

One colon. **State**: `:hover`, `:focus-visible`, `:active`, `:checked`, `:disabled`. **Place** among siblings:

| Selector | Finds |
| --- | --- |
| `:first-child`, `:last-child` | the first, the last |
| `:nth-child(3)` | the third |
| `:nth-child(odd)`, `:nth-child(2n+1)` | 1, 3, 5… |
| `:nth-child(3n)` | 3, 6, 9… |
| `:nth-child(-n + 3)` | the first three |
| `:nth-last-child(2)` | the second from the end |
| `:only-child` | the only one |
| `:empty` | has nothing inside |

`:nth-child` counts **all** siblings. `p:nth-child(2)` means "a `p` that is the second child", not "the second `p`". For the second `p` use `p:nth-of-type(2)`.

## Choosing between selectors

- `:not(.active)`: everything except.
- `:is(h1, h2, h3) a`: shorter than three selectors.
- `:where(...)`: the same as `:is`, but adds no specificity.
- `:has(img)`: a **parent** that contains an image. `.card:has(img)` was impossible in CSS for twenty years.

## Pseudo-elements: a part of an element

Two colons.

```css
.required::after {
  content: " *";
  color: crimson;
}
p::first-line { font-weight: bold; }
::selection { background: gold; }
::placeholder { color: gray; }
```

`::before` and `::after` create a box inside the element, before or after its content. Without `content` they don't appear at all (`content: ""` is enough). They don't work on `img` and `input`, which have no content. Keep important text out of them: it can't be selected or translated.
