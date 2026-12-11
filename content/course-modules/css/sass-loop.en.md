What CSS will this produce? Write it.

```scss
@each $name, $color in (info: steelblue, ok: seagreen, error: crimson) {
  .badge--#{$name} { background: $color; }
}
@for $i from 1 through 3 {
  .gap-#{$i} { gap: $i * 8px; }
}
```
