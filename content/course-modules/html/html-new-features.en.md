## Windows and menus

```html
<button commandfor="cart" command="show-modal">Cart</button>
<dialog id="cart" closedby="any">…</dialog>
```

`command` can be `show-modal`, `close`, `request-close`, `toggle-popover`, `show-popover`, `hide-popover`, or your own with two dashes: `--spin` (a script catches the `command` event). `closedby="any"` closes the window by a click outside.

## A styled select

```html
<select>
  <button><selectedcontent></selectedcontent></button>
  <option value="ua"><img src="ua.svg" alt=""> Ukraine</option>
</select>
```

With the CSS `appearance: base-select` a list can have pictures and any look. Browsers without support show an ordinary list: the pictures just vanish. `<hr>` between options works everywhere already.

## Instant pages

```html
<script type="speculationrules">
{
  "prerender": [{
    "where": { "href_matches": "/tents/*" },
    "eagerness": "moderate"
  }]
}
</script>
```

When the visitor points at a link, the browser prepares the next page beforehand, and it opens instantly. In Chromium; others ignore it.

## Small things

| What | Why |
| --- | --- |
| `<meta name="color-scheme" content="light dark">` | dark fields and scrollbars right away, without a white flash |
| `<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#111">` | the color of the browser's panel |
| `hidden="until-found"` | hidden, but Ctrl+F finds it |
| `fetchpriority` | a file's importance |
| `<link blocking="render">`, `<script blocking="render">` | draw nothing without this |
| `writingsuggestions="false"` | no AI suggestions in the field |
| `<template shadowrootmode>` | a shadow tree without a script |
| `popover="hint"` | a tip that doesn't close menus |

Remember: the list will become outdated, but the question "what if it's not supported?" won't.
