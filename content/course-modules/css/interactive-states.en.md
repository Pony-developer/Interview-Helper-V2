An element should show that it can be clicked, that it's being pressed and that it's unavailable.

| Pseudo-class | When |
| --- | --- |
| `:hover` | the mouse is over |
| `:focus` | has the focus (by click or Tab) |
| `:focus-visible` | has the focus **and** it should be shown (from the keyboard) |
| `:focus-within` | it or something inside has the focus |
| `:active` | is being pressed right now |
| `:disabled` | is turned off |
| `:visited` | a link already opened |

They have the same specificity, so order matters. Remember **LVHFA**: `:link`, `:visited`, `:hover`, `:focus`, `:active`.

```css
.btn { background: seagreen; color: white; cursor: pointer; }
.btn:hover { background: green; }
.btn:focus-visible { outline: 3px solid gold; outline-offset: 2px; }
.btn:active { transform: translateY(1px); }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }
```

## Never just remove the outline

`outline: none` with nothing in its place makes the site unusable from the keyboard: people press Tab and can't see where they are. If you don't like a ring after a mouse click, that's what `:focus-visible` is for: it appears only when needed.

## Hover on phones

On a touch screen `:hover` sticks after a tap. Don't hide anything important behind it, and wrap pretty effects:

```css
@media (hover: hover) {
  .card:hover { translate: 0 -4px; }
}
```

## Parents react to children

```css
.field:focus-within { border-color: teal; }
form:has(:invalid) .submit { opacity: 0.5; }
.card:has(> img) { padding: 0; }
```

`:has()` looks inside: "a form that has an invalid field". It can also look at neighbors: `label:has(+ input:required)::after { content: " *" }`.
