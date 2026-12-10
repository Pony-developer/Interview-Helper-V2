## Catch submit, not click

```js
form.addEventListener("submit", async (event) => {
  event.preventDefault();                     // don't reload the page
  const data = Object.fromEntries(new FormData(form));
  console.log(data.email, data.password);
});
```

The `submit` event also fires on Enter, so the form works from the keyboard. `FormData` collects all fields that have a `name`. All values are **strings** (or files); an unchecked checkbox isn't there at all. For several values with one name use `formData.getAll("tags")`.

## Which event to choose

| Event | When |
| --- | --- |
| `input` | on every change of text |
| `change` | when editing is finished (for text), at once (for checkboxes and lists) |
| `focus` / `blur` | entering and leaving a field; don't bubble |
| `focusin` / `focusout` | the same, but bubble |

## Validation

Start with what HTML gives for free: `required`, `type="email"`, `minlength`, `pattern`. From JavaScript:

```js
input.setCustomValidity(input.value === other.value ? "" : "Passwords differ");
if (!form.reportValidity()) return;   // shows the browser's hints
```

Validation in a browser is for **convenience**. Anyone can send a request bypassing your page, so the server must check everything again.

## Keyboard

```js
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeDialog();
  if ((e.ctrlKey || e.metaKey) && e.code === "KeyS") {
    e.preventDefault();
    save();
  }
});
```

`e.key` is the character (`"s"`, or `"і"` with a Ukrainian layout). `e.code` is the physical key (`"KeyS"`). For hot keys take `code`, so that they work in any layout.

## Pointers

`pointerdown`, `pointermove` and `pointerup` work the same for mouse, finger and pen. During dragging call `el.setPointerCapture(e.pointerId)`, so as not to lose the pointer outside the element.

And remember: a `<div>` with a click listener isn't a button. It isn't focusable, doesn't react to Enter and is invisible to a screen reader. Use `<button>`.
