```html
<ul>
  <li>Bread</li>
  <li>Milk</li>
</ul>

<ol>
  <li>Boil the water</li>
  <li>Add the pasta</li>
</ol>
```

- `<ul>`: the order **doesn't matter**. If you swap the items, the meaning stays.
- `<ol>`: the order **matters**: steps, ratings, results.

Both may contain only `<li>`. Text, headings or a `<div>` right inside `<ul>` are a mistake; inside `<li>` anything goes.

## Attributes of ol

| Attribute | What it does |
| --- | --- |
| `start="5"` | begins with 5 |
| `reversed` | counts down: 3, 2, 1 |
| `type="a"` | a, b, c (also `A`, `i`, `I`, `1`) |
| `<li value="10">` | this item is number 10, then 11 |

Don't type numbers and dots by hand: they'll become wrong after the first insertion.

## Nested lists

The inner list goes **inside the `<li>`** it belongs to, not between items:

```html
<ul>
  <li>Fruit
    <ul>
      <li>Apples</li>
      <li>Pears</li>
    </ul>
  </li>
  <li>Bread</li>
</ul>
```

## Where lists are hiding

A menu, a gallery, search results, a row of cards, breadcrumbs, tags: all of them are lists, even when CSS removes the bullets. A screen reader says "list, 5 items", and the person knows how long it is.

`<menu>` is the same as `<ul>`, but for a toolbar of buttons.
