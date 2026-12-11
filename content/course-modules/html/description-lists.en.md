`<dl>` is a list of pairs: a term and its description.

```html
<dl>
  <dt>HTML</dt>
  <dd>The language of markup.</dd>

  <dt>CSS</dt>
  <dd>The language of styles.</dd>
</dl>
```

`dt` is a *term*, `dd` is a *description*. Good for a glossary, a product's specifications, an order's details, questions with answers, metadata of a record ("Status: Active").

## Not only one to one

One term may have several descriptions, and several terms one description:

```html
<dl>
  <dt>Authors</dt>
  <dd>Olena Koval</dd>
  <dd>Ivan Bondar</dd>

  <dt>Color</dt>
  <dt>Colour</dt>
  <dd>What the eye sees.</dd>
</dl>
```

## Groups

For styling, a pair may be wrapped in a `<div>`. It's the only wrapper that's allowed in `dl`:

```html
<dl>
  <div class="row">
    <dt>Weight</dt>
    <dd>900 g</dd>
  </div>
</dl>
```

## Which list?

| Content | Tag |
| --- | --- |
| items, any order | `ul` |
| steps, places | `ol` |
| name → value | `dl` |
| the same columns for many rows | a table |
