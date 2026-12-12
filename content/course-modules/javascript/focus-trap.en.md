A page is described as an array of elements `{ id, tag, tabindex?, disabled?, hidden?, dialog? }`. Write:

- `focusable(elements)`: the ids of elements that Tab reaches, in Tab order. `a`, `button`, `input`, `select` and `textarea` are focusable by default; anything with `tabindex` 0 or more is too; `tabindex: -1`, `disabled` and `hidden` elements aren't. Elements with a positive `tabindex` go first, in ascending order, then the rest in document order;
- `nextFocus(elements, current, shift)`: the id that gets focus after Tab (or Shift+Tab when `shift` is `true`). If the current element is inside an open dialog (`dialog: true`), the focus stays among the dialog's elements, in a circle.

## Expected output

```text
[ 'skip', 'logo', 'card', 'name', 'save', 'cancel' ]
card cancel name
name cancel
```
