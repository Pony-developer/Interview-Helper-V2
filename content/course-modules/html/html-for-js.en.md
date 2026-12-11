JavaScript finds elements by selectors. Give it hooks that won't disappear together with the design:

| Hook | For |
| --- | --- |
| `id` | one particular element, `<label for>`, anchors |
| `class` | styles |
| `data-*` | data and actions for scripts |
| `name` | form fields: `form.elements.email` |

If a class is needed only by a script, name it `js-…` or take `data-action`.

## Scripts in a page

```html
<script src="app.js" defer></script>          <!-- a file -->
<script type="module" src="main.js"></script> <!-- a module: import works -->
<script>console.log("inline")</script>        <!-- right here -->
<script type="application/json" id="settings">{"lang": "en"}</script>
```

- A `<script>` with `src` ignores the code inside.
- A module is deferred by itself, runs once and lives in its own scope.
- `<script nomodule>` is for browsers from before 2018.
- An unknown `type` isn't run: it's a way to pass data.

```html
<script type="importmap">
{ "imports": { "lodash": "/vendor/lodash.js" } }
</script>
```

An *import map* says where to find `import "lodash"`. It must stand **before** the modules.

## Handlers

`onclick="…"` in HTML works, but mixes the layers, isn't compatible with CSP, and holds one handler only. Better `addEventListener` in a file.

## Without JavaScript

`<noscript>` is shown only when scripts are off. But scripts more often simply fail to load. The way out is *progressive enhancement*: first a form and links that work on their own, then JavaScript that makes them nicer.
