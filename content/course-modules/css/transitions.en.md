A transition turns a jump between two values into a smooth change:

```css
.btn {
  background: seagreen;
  transition: background-color 200ms ease-out;
}
.btn:hover { background: darkgreen; }
```

The order: property, duration, timing function, delay. Put it on the **element itself**, not on `:hover`, or it will be smooth only one way.

```css
.card {
  transition: transform 200ms ease-out, box-shadow 200ms ease-out;
}
```

## Timing functions

| Function | Feeling |
| --- | --- |
| `ease` (default) | soft start and end |
| `ease-out` | fast, then slows down: for things **appearing** |
| `ease-in` | speeds up: for things **leaving** |
| `linear` | even: for spinners |
| `cubic-bezier(.34, 1.56, .64, 1)` | goes a little too far and comes back |
| `steps(4)` | in jumps |

Good durations: 100–200ms for buttons, 200–300ms for menus and windows. Longer feels slow.

## What can't be smooth

- **`display`** jumps. For popups use `opacity` + `visibility` (or the new `transition-behavior: allow-discrete` with `@starting-style`).
- **`height: auto`**: the browser doesn't know the number in advance. A trick that works everywhere is animating a grid row:

```css
.wrap { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 250ms; }
.wrap.open { grid-template-rows: 1fr; }
.wrap > * { overflow: hidden; }
```

- **Gradients**: animate `opacity` of a layer or use `@property`.

## Avoid transition: all

It animates things you didn't plan (color at a theme change, say) and costs more. List the properties.

`transform` and `opacity` are the cheapest: they don't make the browser recalculate the page.
