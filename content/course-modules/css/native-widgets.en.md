The browser has ready-made widgets. They work from the keyboard and need little or no JavaScript: all that's left is to style them.

## details: an accordion

```html
<details name="faq">
  <summary>How much is delivery?</summary>
  <p>It's free.</p>
</details>
```

```css
summary { list-style: none; cursor: pointer; }
summary::after { content: "+"; }
details[open] summary::after { content: "−"; }
```

`list-style: none` removes the triangle (older Safari also needs `summary::-webkit-details-marker { display: none }`). Several `details` with the same `name` close each other.

## dialog: a modal window

```css
dialog {
  border: 0;
  border-radius: 16px;
  padding: 24px;
  max-width: min(90vw, 480px);
}
dialog::backdrop { background: rgb(0 0 0 / 60%); }
```

JavaScript opens it with `showModal()`. The rest of the page becomes unavailable, Esc closes it, focus returns. It's above any `z-index`. Don't set `display` on `dialog` itself, or it'll be visible while closed: write `dialog[open] { display: grid }`.

## popover: a menu or a tip

```html
<button popovertarget="menu">Menu</button>
<div id="menu" popover>…</div>
```

Not a line of JavaScript: it opens on click and closes by Esc or a click outside. Style the open state with `:popover-open`.

| | `dialog` + `showModal()` | `popover` |
| --- | --- | --- |
| The page behind | blocked | works |
| Click outside | doesn't close | closes |
| For | confirmations, forms | menus, tips |
