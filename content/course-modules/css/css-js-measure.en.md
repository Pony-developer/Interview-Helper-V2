## Reading the result

| In JavaScript | What it gives |
| --- | --- |
| `el.style.color` | only what's in the `style` attribute |
| `getComputedStyle(el).color` | the final value after the cascade |
| `el.getBoundingClientRect()` | position and size on the screen, with transforms |
| `el.offsetWidth` | width with padding and border |
| `el.clientWidth` | width without the border and scrollbar |
| `el.scrollWidth` | the content's width, even hidden |

So "is the text cut off?" is `el.scrollWidth > el.clientWidth`.

## Layout thrashing

The browser puts off recalculation until it's needed. But reading a size forces it to calculate **right now**:

```js
// slow: write, read, write, read…
for (const box of boxes) {
  box.style.width = box.parentElement.offsetWidth / 2 + "px";
}

// fast: read everything first, then write
const widths = boxes.map((b) => b.parentElement.offsetWidth);
boxes.forEach((b, i) => (b.style.width = widths[i] / 2 + "px"));
```

## Conditions and events

```js
const dark = matchMedia("(prefers-color-scheme: dark)");
dark.addEventListener("change", (e) => setTheme(e.matches));

new ResizeObserver(([entry]) => draw(entry.contentRect.width)).observe(chart);

el.addEventListener("transitionend", () => el.remove());
```

- `matchMedia` is a media query in a script: the breakpoint isn't repeated as a number in `resize`.
- `ResizeObserver` watches the size of an **element**. It's a container query for JavaScript, useful in charts.
- `transitionend` and `animationend` tell you when motion is over. If the motion is off (`prefers-reduced-motion`), the event won't come, so don't hang important things on it. `Promise.all(el.getAnimations().map((a) => a.finished))` is more reliable.

## Can it be done without JavaScript?

Ask each time. Accordions (`details`), menus (`popover`), tabs (`:checked`), carousels (`scroll-snap`), sticky headers and reactions to a child (`:has()`) no longer need it.
