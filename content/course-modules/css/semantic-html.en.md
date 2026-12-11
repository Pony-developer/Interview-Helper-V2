Half of the trouble with CSS comes from bad HTML. Before you style, look at the markup.

## Choose a tag by meaning

| Instead of | Write | What you get for free |
| --- | --- | --- |
| `<div class="header">` | `<header>` | screen readers know the region |
| `<div onclick>` | `<button>` | keyboard, focus, `:disabled` |
| `<span class="link">` | `<a href>` | opening in a new tab, `:visited` |
| `<div class="list">` | `<ul><li>` | "a list of 5 items" |
| `<b class="title">` | `<h2>` | a table of contents for the page |
| `<div class="popup">` | `<dialog>` | Esc, the top layer, `::backdrop` |
| `<div class="accordion">` | `<details>` | opening and closing without JavaScript |

A rule of thumb: **a click that goes somewhere is `a`; a click that does something is `button`**.

## How many wrappers?

A wrapper is needed when a group must be laid out **together**:

```html
<article class="card">
  <img src="tent.jpg" alt="">
  <div class="card__body">
    <h3>Tent</h3>
    <p>For two people</p>
  </div>
</article>
```

`card__body` lets you set padding on the text but not on the picture. If a wrapper has no styles and no meaning, remove it: in flex and grid each extra level breaks the link between the container and the items.

## Don't choose a tag by its look

`<h4>` because "h2 is too big" is a mistake: levels shouldn't be skipped. Take the right level and set the size in CSS. Likewise `<br><br>` is not a margin, and a table is not a layout.

## Hooks for styles

Classes for looks, ids for links and labels, `data-*` for states and JavaScript. If a class is needed only by a script, name it `js-…`, so nobody removes it together with the styles.
