Який CSS з цього вийде? Напишіть його.

```scss
@each $name, $color in (info: steelblue, ok: seagreen, error: crimson) {
  .badge--#{$name} { background: $color; }
}
@for $i from 1 through 3 {
  .gap-#{$i} { gap: $i * 8px; }
}
```
