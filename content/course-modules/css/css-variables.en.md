A custom property is your own property. Its name starts with two dashes; you read it with `var()`.

```css
:root {
  --brand: seagreen;
  --space: 8px;
}
.btn {
  background: var(--brand);
  padding: var(--space) calc(var(--space) * 2);
}
```

Change one line and the whole site changes. `:root` is `html`, so the variable is visible everywhere.

## They live in the cascade

Unlike Sass variables, which are replaced while the file is being built, these work **in the browser**. They inherit, can be changed in a media query, on hover, or from JavaScript.

```css
.card { --accent: teal; border-color: var(--accent); }
.card.danger { --accent: crimson; }
```

A variant is one line. The component reads the variable, and you set it outside: that's how modern components are configured.

## A spare value

`var(--accent, teal)`: if `--accent` isn't set, take `teal`.

## Traps

1. **Units don't stick.** `--n: 20; width: var(--n)px` doesn't work. Use `calc(var(--n) * 1px)`.
2. **They don't work in conditions**: `@media (min-width: var(--bp))` isn't possible.
3. **A wrong value.** `--c: 20px; color: var(--c)`: the browser finds out too late to take the previous rule, so `color` becomes inherited.
4. **Computed where declared.** In `:root { --a: 10px; --b: calc(var(--a) * 2) }` the children inherit the ready `--b: 20px`. Changing `--a` lower down won't change `--b`.

## @property

Registers a variable with a type. The browser then knows it's, say, an angle, and **can animate it**:

```css
@property --angle {
  syntax: "<angle>";
  inherits: false;
  initial-value: 0deg;
}
```
