**ARIA** is a set of attributes that change what a screen reader says. They **don't change** the look or the behavior: `role="button"` doesn't make a `div` pressable.

Three groups:

- **roles**: `role="tab"`, `role="alert"`;
- **properties**: `aria-label`, `aria-describedby`, `aria-controls`;
- **states**, which a script changes: `aria-expanded`, `aria-selected`, `aria-checked`.

## Five rules

1. **If there's a native element, use it.** `<button>`, not `<div role="button">`.
2. **Don't change the meaning of native elements.** `<h2 role="tab">` is no longer a heading.
3. **Everything must work from the keyboard.** You promised a button: do Enter and Space.
4. **Don't hide what can be focused** with `aria-hidden` or `role="presentation"`.
5. **Everything interactive has a name.**

"No ARIA is better than bad ARIA": pages with ARIA have more mistakes on average than pages without it.

## Excessive ARIA

```html
<button role="button">       <!-- it's already a button -->
<nav role="navigation">      <!-- already navigation -->
<ul role="list">             <!-- already a list -->
<a href="/" aria-label="Home">Home</a>   <!-- the text is enough -->
<div aria-label="Block">     <!-- a div without a role can't have a name -->
```

## Names and descriptions

| Attribute | What it does |
| --- | --- |
| `aria-label="Close"` | a name as text; isn't visible, isn't always translated |
| `aria-labelledby="id"` | the name is taken from another element; may be several ids |
| `aria-describedby="id"` | an addition that's read after the name |

If there's visible text, take `labelledby`: one text is easier to keep up to date.
