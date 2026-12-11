## States

A script changes them together with the look:

| Attribute | Where |
| --- | --- |
| `aria-expanded="true/false"` | on the **button** that opens something |
| `aria-controls="id"` | what it opens |
| `aria-pressed` | a toggle button: "Bold" |
| `aria-selected` | a tab, an option |
| `aria-current="page"` | the current item: a page, a step (`step`), a date |
| `aria-sort="ascending"` | the sorted column, on `th` |
| `aria-invalid`, `aria-busy`, `aria-disabled` | an error, loading, switched off |

```html
<button type="button" aria-expanded="false" aria-controls="menu">Menu</button>
<ul id="menu" hidden>…</ul>
```

## Live regions

A message has appeared in the corner. A sighted person sees it; a blind one doesn't know about it. A live region speaks up by itself:

| What | When it speaks |
| --- | --- |
| `role="status"` (`aria-live="polite"`) | when the person pauses: "Saved", "12 found" |
| `role="alert"` (`aria-live="assertive"`) | interrupts: errors |
| `<output>` | the result of a calculation, polite |
| `role="log"` | a chat: only what's new |

The region must be on the page **beforehand**, empty; the script puts the text in it.

## Tabs

```html
<div role="tablist" aria-label="Product">
  <button role="tab" id="t1" aria-selected="true" aria-controls="p1">Description</button>
  <button role="tab" id="t2" aria-selected="false" aria-controls="p2" tabindex="-1">Reviews</button>
</div>
<div role="tabpanel" id="p1" aria-labelledby="t1">…</div>
<div role="tabpanel" id="p2" aria-labelledby="t2" hidden>…</div>
```

The script moves the focus with the arrows. Ready patterns for all widgets: *ARIA Authoring Practices Guide* (APG).
