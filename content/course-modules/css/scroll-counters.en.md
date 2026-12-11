## A carousel without JavaScript

```css
.carousel {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
}
.carousel > * {
  flex: 0 0 100%;
  scroll-snap-align: start;
}
```

After a swipe the slide "sticks" to the edge. `mandatory` always sticks, `proximity` only when it's near. `scroll-padding` leaves room for a sticky header.

`scroll-behavior: smooth` on `html` makes jumps to `#anchors` smooth.

## Counters

```css
article { counter-reset: section; }
article h2 { counter-increment: section; }
article h2::before { content: counter(section) ". "; }
```

Reset, add, show. The numbers are updated when you add or remove headings. For nested lists there's `counters(item, ".")`: 1.2.3. Formats: `counter(section, upper-roman)`.

## Lists

```css
li::marker { color: teal; font-weight: bold; }
ul { list-style: "→ "; }
```

`::marker` is the bullet itself. Only color, font and content can be changed. To remove it: `list-style: none` (Safari's VoiceOver then stops calling it a list; add `role="list"`).

## Content from attributes

`content: attr(data-tip)` shows the text from an attribute; `content: "" / "alt text"` sets or removes what a screen reader will say.
