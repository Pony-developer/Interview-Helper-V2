The browser has ready-made widgets that work from the keyboard and are known to screen readers.

## details: show more

```html
<details name="faq" open>
  <summary>How much is delivery?</summary>
  <p>It's free.</p>
</details>
<details name="faq">
  <summary>Can I return it?</summary>
  <p>Within 14 days.</p>
</details>
```

- `open`: opened from the start;
- the same `name`: only one is open at a time (an accordion);
- the page search (Ctrl+F) finds the text inside and opens it.

`hidden="until-found"` does the same for any block: it's hidden, but the search opens it.

## dialog: a window

```html
<button type="button" commandfor="ask" command="show-modal">Delete…</button>

<dialog id="ask" aria-labelledby="ask-title">
  <h2 id="ask-title">Delete the file?</h2>
  <form method="dialog">
    <button value="no" autofocus>Cancel</button>
    <button value="yes">Delete</button>
  </form>
</dialog>
```

- `command="show-modal"` + `commandfor` opens it without a script (*invoker commands*, since 2025). In older browsers: `dialog.showModal()`.
- `<form method="dialog">` closes the window instead of sending; the `value` of the button will be in `dialog.returnValue`.
- Esc closes, the rest of the page is unavailable, the focus returns to the button.
- `autofocus`: where the focus goes after opening. In a dangerous question, to the safe button.
- `closedby="any"` closes it by a click outside.

Just the `open` attribute shows a window that **isn't modal**: the page behind remains available. Don't write it by hand.
