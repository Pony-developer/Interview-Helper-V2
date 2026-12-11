JavaScript decides **what state** the page is in; CSS decides **how it looks**. Don't mix the jobs.

```js
// bad: the look is written in the script
menu.style.display = "block";
menu.style.background = "white";

// good: only the state changes
menu.classList.add("is-open");
```

Inline styles from a script beat all your CSS, and you can't change them in a media query or a theme.

## Three ways to pass a state

**A class**, for yes or no: `el.classList.toggle("is-open")`.

**A data attribute**, when there are several values:

```css
.order[data-status="new"] { border-color: steelblue; }
.order[data-status="paid"] { border-color: seagreen; }
```

One attribute always has one value, so you can't end up with "new" and "paid" at once, as happens with classes.

**An ARIA attribute**, when it describes the same state for a screen reader. Style it directly, and the look can't get out of step with the meaning:

```css
[aria-expanded="true"] .arrow { rotate: 180deg; }
[aria-selected="true"] { font-weight: bold; }
[aria-invalid="true"] { border-color: crimson; }
[aria-busy="true"] { opacity: 0.5; }
```

## Passing numbers: variables

```js
card.style.setProperty("--x", `${event.offsetX}px`);
```

```css
.card { background: radial-gradient(circle at var(--x, 50%), gold, white); }
```

The script passes only the number, and the style decides what to do with it. To read one: `getComputedStyle(el).getPropertyValue("--x")`.
