Start with a reset, because controls don't inherit the font:

```css
input, select, textarea, button { font: inherit; color: inherit; }
```

A font of at least **16px** in fields keeps iPhones from zooming in on focus.

## A field

```css
.field { display: grid; gap: 4px; }
.field input {
  padding: 10px 12px;
  border: 1px solid gray;
  border-radius: 8px;
}
.field input:focus-visible {
  outline: 2px solid teal;
  border-color: teal;
}
.field input:user-invalid { border-color: crimson; }
```

`:invalid` is on from the start, so an empty required field is red before the person has typed anything. `:user-invalid` waits until they finish. A placeholder is not a label: it disappears as soon as you type.

## Checkboxes and radio buttons

Just the color? One line for checkboxes, radio buttons, sliders and progress bars:

```css
:root { accent-color: teal; }
```

A fully custom one:

```css
.check {
  appearance: none;
  width: 20px;
  height: 20px;
  border: 2px solid gray;
  border-radius: 4px;
}
.check:checked { background: teal; border-color: teal; }
```

`appearance: none` removes the system look, but leaves a real checkbox: Space works and screen readers understand it. Never replace it with a `div`.

## Pseudo-classes for forms

`:checked`, `:indeterminate`, `:required`, `:optional`, `:placeholder-shown` (the field is empty), `:read-only`, `:in-range`, `:out-of-range`, `:default`.

`field-sizing: content` makes a `textarea` grow with its text (not in all browsers yet).
